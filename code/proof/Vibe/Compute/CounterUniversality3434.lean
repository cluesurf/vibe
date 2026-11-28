import Vibe.Compute.BennettCounter3434
import Vibe.Generated.CounterCompiler

/-!
# Vibe Theory: Every 3-Counter Program Runs Forward on `{3,4,3,4}`

Lean's `compile` turns any 3-counter program (Minsky's machine: `inc j next`, `dec j next zero`, `halt`, over
counters 0, 1, 2) into an origin controller of the reversible counter rule. This file proves, for every program and
every counter vector, that the controller `compile` gives, on cell 0 with `U_rev` on every other cell, simulates the
program forward, one instruction per dispatch. The proofs are about Lean's `compile` and Lean's macro beats. The
bridge `gen_counter_compiler_eq` ties them to the tables of `code/compute/counter-compiler.ts` only on the programs
it lists (`compile` equals `compileProgram` there) and on the schedule constants; the TypeScript compiler and
controller in general are checked by experiment, not proved here. The structure added to the bare rule is named: an alphabet of 12
symbols per port, one origin controller with its own state (row, launch counter, return counter), and the program
itself, which lives in the controller's rows. The homogeneous rule alone computes nothing here.

The compiled controller has `1 + 2n` rows for `n` instructions (`compile`): row 0 the start,
row `1 + 2i` the even row of instruction `i` (its dispatch beat, then its macro), row `2 + 2i` its odd row (one plain
beat). An INC row runs the INC macro of `Vibe.Compute.CounterRay3434` on its counter's ray and exits to the odd row
of `next`; a DEC row first reads the local zero test (the counter is 0 iff the minus port of its ray on the origin
holds `M`), then takes one plain beat to the odd row of `zero`, or runs the DEC macro and exits to the odd row of
`next`; a halt row is absorbing. Each macro beat is exactly `macroFwd` of `Vibe.Compute.BennettCounter3434` with its
two phase labels read as the row and its exit (`gMacro`): nothing beyond the macro lemmas proved there and the
reduction to five glued lines is used.

The headline theorems:

- `gen_counter_compiler_eq`: on the programs of `Vibe.Generated.CounterCompiler` (Bennett's and five more),
  `compile` gives the rows that `compileProgram` of `code/compute/counter-compiler.ts` gives, and `MACRO_SCHEDULES`
  and `COUNTER_LINES` there are `firstSym`, `launchG`, `ret1Sym`, `retDone`, `ret2Sym` and rays 0, 1, 2.
- `thm_universality_step`: for every well-formed program and machine state with a next state, the glued system
  goes from the encoded dispatch of the state to the encoded dispatch of the next state in `cost` beats
  (`inc`: `4c + 12`; `dec`: `2` on a zero test, else `4c + 8`; `c` the counter at dispatch), never on a halt row.
- `thm_universality_glued`: the same for `n` machine steps, in `runTime` beats, the sum of the step costs.
- `thm_universality_honeycomb`: on the honeycomb itself, from the encoded seed of counters `v` at the start row,
  `2 + runTime` beats of the coupled system reach the encoded seed of the machine's state after `n` steps at the
  dispatch of its instruction; a halting state's controller stays on its halt row ever after.
- `thm_universality_halting`: the machine halts from `(0, v)` iff the honeycomb controller ever reaches a halt row.
- `thm_universality_undecidable_of`: a reduction, nothing more. For any class of deciders, if none decides the
  halting of 3-counter programs (Minsky's theorem, a stated hypothesis here, never an axiom), none decides whether
  the honeycomb controller halts.
- `thm_universality_bennett`: Bennett's program, compiled, is one instance: from `(c1, c2, 0)` it reaches
  `(c1, c2 + 2 c1, 0)` at its halt row in exactly `bennettTime c1 c2` beats, the time of `thm_bennett_counter`.

No reversal is claimed. A program where two instructions jump to one merges states, so the compiled system is only
forward deterministic; the coupled system is not a bijection, and nothing here says it is.

Zero `sorry`, zero `axiom`, zero `native_decide`.
-/

set_option autoImplicit false

namespace Vibe

namespace Compute

namespace CounterUniversality3434

open ReversibleCounter3434 CounterRay3434 BennettCounter3434

/-! ## 3-counter programs -/

/-- One instruction over counters 0, 1, 2. -/
inductive Instr where
  | inc (j : Fin 3) (next : Nat)
  | dec (j : Fin 3) (next ifZero : Nat)
  | halt
  deriving DecidableEq, Repr

/-- A program: instruction `i` at index `i`. -/
abbrev Program := List Instr

/-- The three counters. -/
abbrev Counters := Fin 3 → Nat

/-- A machine state: the program counter and the counters. -/
abbrev MState := Nat × Counters

/-- One step of the direct interpreter (`interpretStep`); `none` at a halt or past the program. -/
def mstep (P : Program) (s : MState) : Option MState :=
  match P[s.1]? with
  | some (.inc j n) => some (n, Function.update s.2 j (s.2 j + 1))
  | some (.dec j n z) => if s.2 j = 0 then some (z, s.2) else some (n, Function.update s.2 j (s.2 j - 1))
  | _ => none

/-- `n` steps of the interpreter. -/
def mrun (P : Program) : Nat → MState → Option MState
  | 0, s => some s
  | n + 1, s => (mstep P s).bind (mrun P n)

/-- The program counter is on a halt instruction. -/
def IsHalt (P : Program) (pc : Nat) : Prop := P[pc]? = some .halt

/-- The jump targets of an instruction lie in a program of length `n`. -/
def Targets (n : Nat) : Instr → Prop
  | .inc _ a => a < n
  | .dec _ a b => a < n ∧ b < n
  | .halt => True

/-- A well-formed program: every jump target is an instruction (`compileProgram` refuses any other). -/
def WF (P : Program) : Prop := ∀ (i : Nat) (ins : Instr), P[i]? = some ins → Targets P.length ins

/-- The beats from one dispatch to the next (`predictedBeats`): `inc` `4c + 12`, `dec` `2` on a zero test, else
    `4c + 8`. -/
def cost (P : Program) (s : MState) : Nat :=
  match P[s.1]? with
  | some (.inc j _) => 4 * s.2 j + 12
  | some (.dec j _ _) => if s.2 j = 0 then 2 else 4 * s.2 j + 8
  | _ => 0

/-- The beats of `n` steps: the sum of their costs. -/
def runTime (P : Program) : Nat → MState → Nat
  | 0, _ => 0
  | n + 1, s =>
    match mstep P s with
    | some s' => cost P s + runTime P n s'
    | none => 0

/-! ## The compiler -/

/-- A row of the compiled controller (`ControlRow` of `code/compute/counter-compiler.ts`). -/
inductive CRow where
  | start (next : Nat)
  | odd (pc next : Nat)
  | inc (pc : Nat) (counter : Fin 3) (exit : Nat)
  | dec (pc : Nat) (counter : Fin 3) (exit ifZero : Nat)
  | halt (pc : Nat)
  deriving DecidableEq, Repr

/-- The even row of instruction `pc`: its dispatch beat and macro. -/
def evenRow (pc : Nat) : Nat := 1 + 2 * pc

/-- The odd row of instruction `pc`: one plain beat to its even row. -/
def oddRow (pc : Nat) : Nat := 2 + 2 * pc

/-- The even row of one instruction. -/
def instrRow (pc : Nat) : Instr → CRow
  | .inc j n => .inc pc j (oddRow n)
  | .dec j n z => .dec pc j (oddRow n) (oddRow z)
  | .halt => .halt pc

/-- Row `r` of the compiled program. -/
def rowOf (P : Program) (r : Nat) : CRow :=
  if r = 0 then .start (oddRow 0)
  else if r % 2 = 1 then instrRow ((r - 1) / 2) (P.getD ((r - 1) / 2) .halt)
  else .odd ((r - 2) / 2) (evenRow ((r - 2) / 2))

/-- Lean's counterpart of `compileProgram`: the `1 + 2n` rows (equal to it on the bridged programs). -/
def compile (P : Program) : List CRow := (List.range (1 + 2 * P.length)).map (rowOf P)

/-- A controller state: the row, and the macro sub-state (`launch`, `ret`). -/
structure CState where
  row : Nat
  launch : Nat
  ret : Nat
  deriving DecidableEq, Repr

/-- The ray of counter `j`: rays 0, 1, 2 (slots 0, 1, 4). -/
def ray (j : Fin 3) : Fin 5 := ⟨j.val, by omega⟩

/-- A macro beat of row `row` exiting to `exit`: `macroFwd` with its phase labels 0 (inside the macro) and 1 (the
    exit) read as `row` and `exit`. -/
def gMacro (v : Dock) (row l r : Nat) (j : Fin 5) (inc : Bool) (exit : Nat) : Dock × CState :=
  let o := macroFwd v 0 l r j inc 1
  (o.1, if o.2.phase = 1 then ⟨exit, 0, 0⟩ else ⟨row, o.2.launch, o.2.ret⟩)

/-- One forward beat of the origin under the compiled controller `C`, before the stream (`compiledForward`). The
    zero test is read at the dispatch beat only; a halt row (or a row past the table) is absorbing: a plain beat that
    keeps the state, where the code has no step. -/
def cFwd (C : List CRow) (q : CState) (v : Dock) : Dock × CState :=
  match C[q.row]? with
  | some (.start n) => (cellMap v, ⟨n, 0, 0⟩)
  | some (.odd _ n) => (cellMap v, ⟨n, 0, 0⟩)
  | some (.inc _ j e) => gMacro v q.row q.launch q.ret (ray j) true e
  | some (.dec _ j e z) =>
    if q.launch = 0 ∧ q.ret = 0 ∧ v (rayMinus (ray j)) = 1 then (cellMap v, ⟨z, 0, 0⟩)
    else gMacro v q.row q.launch q.ret (ray j) false e
  | _ => (cellMap v, q)

/-! ## The glued five-ray system under the compiled controller -/

/-- One beat of the glued system: the compiled controller on the origin, `L` on every other cell, then the stream. -/
def gStep (C : List CRow) (p : Glue × CState) : Glue × CState :=
  (fun k => rayOut (p.1 k) ((cFwd C p.2 (dock p.1)).1 (rayPlus k), (cFwd C p.2 (dock p.1)).1 (rayMinus k)),
    (cFwd C p.2 (dock p.1)).2)

/-- The controller is not on a halt row. -/
def Live (C : List CRow) (p : Glue × CState) : Prop := ∀ pc, C[p.2.row]? ≠ some (.halt pc)

/-- `k` beats take `a` to `b`, none of them on a halt row. -/
def Seg (C : List CRow) (k : Nat) (a b : Glue × CState) : Prop :=
  (gStep C)^[k] a = b ∧ ∀ i < k, Live C ((gStep C)^[i] a)

-- [helper]
theorem seg_one {C : List CRow} {a b : Glue × CState} (h : gStep C a = b) (hl : Live C a) : Seg C 1 a b :=
  ⟨h, fun i hi => by obtain rfl : i = 0 := by omega
                     exact hl⟩

-- [helper]
theorem seg_trans {C : List CRow} {k m : Nat} {a b c : Glue × CState} (h1 : Seg C k a b) (h2 : Seg C m b c) :
    Seg C (k + m) a c := by
  refine ⟨?_, fun i hi => ?_⟩
  · rw [Nat.add_comm, Function.iterate_add_apply, h1.1, h2.1]
  · by_cases hik : i < k
    · exact h1.2 i hik
    · obtain ⟨d, rfl⟩ : ∃ d, i = k + d := ⟨i - k, by omega⟩
      rw [Nat.add_comm, Function.iterate_add_apply, h1.1]
      exact h2.2 d (by omega)

-- [helper]
theorem seg_congr {C : List CRow} {k k' : Nat} {a b : Glue × CState} (h : Seg C k a b) (hk : k = k') :
    Seg C k' a b := hk ▸ h

-- [helper]
theorem seg_refl (C : List CRow) (a : Glue × CState) : Seg C 0 a a :=
  ⟨rfl, fun _ hi => absurd hi (Nat.not_lt_zero _)⟩

/-- The glued step when the origin applies the plain `L`. -/
-- [helper]
theorem gstep_plain (C : List CRow) (cs : Fin 5 → Nat) (t : Nat) (q q' : CState)
    (h : cFwd C q (dock (enc cs t)) = (cellMap (dock (enc cs t)), q')) :
    gStep C (enc cs t, q) = (enc cs (t + 1), q') := by
  unfold gStep
  rw [h]
  refine Prod.ext ?_ rfl
  funext k
  simp only [cellMap_plus, cellMap_minus, dock_plus, dock_minus]
  exact idle_out _ _

/-! ## One macro under the compiled controller -/

/-- A whole macro on counter ray `J` from row `R`: `macroLen` beats from sub-state (0, 0) reach the exit row `e`
    with sub-state (0, 0), never on a halt row. The hypothesis says that the controller's beats inside the macro are
    `gMacro`. -/
-- [helper]
theorem macro_seg (C : List CRow) (J : Fin 5) (inc : Bool) (cs : Fin 5 → Nat) (R e : Nat)
    (hJ : J.val < 3) (hdec : inc = false → 1 ≤ cs J) (hR : ∀ pc, C[R]? ≠ some (.halt pc))
    (hstep : ∀ t < macroLen inc (cs J),
      cFwd C ⟨R, min t (launchG inc + 1), t - 4 * cs J⟩ (dock (macroGlue J inc cs t)) =
        gMacro (dock (macroGlue J inc cs t)) R (min t (launchG inc + 1)) (t - 4 * cs J) J inc e) :
    Seg C (macroLen inc (cs J)) (macroGlue J inc cs 0, ⟨R, 0, 0⟩)
      (macroGlue J inc cs (macroLen inc (cs J)), ⟨e, 0, 0⟩) := by
  set N := macroLen inc (cs J) with hN
  let cq : Nat → CState := fun t =>
    if t = N then ⟨e, 0, 0⟩ else ⟨R, min t (launchG inc + 1), t - 4 * cs J⟩
  have hN1 : 1 ≤ N := by simp [hN, macroLen]
  have key : ∀ t ≤ N, Seg C t (macroGlue J inc cs 0, ⟨R, 0, 0⟩) (macroGlue J inc cs t, cq t) := by
    intro t
    induction t with
    | zero =>
      intro _
      have : cq 0 = ⟨R, 0, 0⟩ := by simp [cq, show (0 : Nat) ≠ N by omega]
      rw [this]; exact seg_refl C _
    | succ t ih =>
      intro ht
      have hq : cq t = ⟨R, min t (launchG inc + 1), t - 4 * cs J⟩ := by simp [cq, show t ≠ N by omega]
      refine seg_trans (ih (by omega)) (seg_one ?_ ?_)
      · obtain ⟨o1, o2⟩ := macro_out J inc cs 0 1 t hJ hdec (by omega)
        rw [hq]
        unfold gStep
        simp only [hstep t (by omega), gMacro]
        rw [o1, o2]
        refine Prod.ext rfl ?_
        by_cases hT : t + 1 = N
        · simp [hT, cq, ← hN]
        · simp [hT, macroCtrl, cq, ← hN]
      · intro pc
        rw [hq]
        exact hR pc
  have := key N le_rfl
  simpa [cq] using this

/-- The counters `cs` extended to the five rays (the park rays 3, 4 hold value 0). -/
def ext (v : Counters) : Fin 5 → Nat := fun k => if h : k.val < 3 then v ⟨k.val, h⟩ else 0

-- [helper]
theorem ext_ray (v : Counters) (j : Fin 3) : ext v (ray j) = v j := by
  simp [ext, ray]

-- [helper]
theorem ext_3 (v : Counters) : ext v 3 = 0 := rfl

-- [helper]
theorem ext_4 (v : Counters) : ext v 4 = 0 := rfl

-- [helper]
theorem ext_update (v : Counters) (j : Fin 3) (x : Nat) :
    Function.update (ext v) (ray j) x = ext (Function.update v j x) := by
  funext k
  fin_cases j <;> fin_cases k <;> simp [ext, ray]

/-- A macro from an encoded even state to the encoded odd state with counter `J` moved by one. -/
-- [helper]
theorem macro_enc_seg (C : List CRow) (J : Fin 5) (inc : Bool) (cs : Fin 5 → Nat) (R e : Nat)
    (hJ : J.val < 3) (hdec : inc = false → 1 ≤ cs J) (h3 : cs 3 = 0) (h4 : cs 4 = 0)
    (hR : ∀ pc, C[R]? ≠ some (.halt pc))
    (hcf : ∀ (l r : Nat) (w : Dock), (inc = true ∨ l ≠ 0 ∨ w (rayMinus J) ≠ 1) →
      cFwd C ⟨R, l, r⟩ w = gMacro w R l r J inc e) :
    Seg C (macroLen inc (cs J)) (enc cs 0, ⟨R, 0, 0⟩)
      (enc (Function.update cs J (if inc then cs J + 1 else cs J - 1)) 1, ⟨e, 0, 0⟩) := by
  obtain ⟨-, -, -, f4, -⟩ := sched_facts inc (cs J) hdec
  have hj3 : J ≠ 3 := fun h => by rw [h] at hJ; exact absurd hJ (by decide)
  have hj4 : J ≠ 4 := fun h => by rw [h] at hJ; exact absurd hJ (by decide)
  have e0 : macroGlue J inc cs 0 = enc cs 0 := by
    funext k
    by_cases hk : k = J
    · subst hk; simp [macroGlue, enc, act, beats, cnt]
    · by_cases hk3 : k = 3
      · subst hk3; simp [macroGlue, enc, hk, h3]
      · by_cases hk4 : k = 4
        · subst hk4; simp [macroGlue, enc, hk, h4]
        · simp [macroGlue, enc, hk, hk3, hk4]
  have eN : macroGlue J inc cs (macroLen inc (cs J)) =
      enc (Function.update cs J (if inc then cs J + 1 else cs J - 1)) 1 := by
    have hodd : macroLen inc (cs J) % 2 = 1 := by unfold macroLen; omega
    funext k
    by_cases hk : k = J
    · subst hk; simp [macroGlue, enc, (macro_run inc (cs k) hdec).2]
    · by_cases hk3 : k = 3
      · subst hk3
        simp [macroGlue, enc, hk, h3, show 4 * cs J < macroLen inc (cs J) by unfold macroLen; omega,
          cnt_odd_eq 0 _ hodd]
      · by_cases hk4 : k = 4
        · subst hk4
          simp [macroGlue, enc, hk, h4, show 4 * cs J + retDone inc < macroLen inc (cs J) by unfold macroLen; omega,
            cnt_odd_eq 0 _ hodd]
        · simp [macroGlue, enc, hk, hk3, hk4, cnt_odd_eq _ _ hodd]
  have hstep : ∀ t < macroLen inc (cs J),
      cFwd C ⟨R, min t (launchG inc + 1), t - 4 * cs J⟩ (dock (macroGlue J inc cs t)) =
        gMacro (dock (macroGlue J inc cs t)) R (min t (launchG inc + 1)) (t - 4 * cs J) J inc e := by
    intro t _
    apply hcf
    by_cases hinc : inc = true
    · exact Or.inl hinc
    · right
      by_cases h0 : t = 0
      · right
        subst h0
        rw [e0, enc_minus]
        have := hdec (by simpa using hinc)
        simp [show cs J ≠ 0 by omega]
      · left; omega
  have := macro_seg C J inc cs R e hJ hdec hR hstep
  rw [e0, eN] at this
  exact this

/-! ## One machine step -/

-- [helper]
theorem compile_get (P : Program) (r : Nat) (hr : r < 1 + 2 * P.length) : (compile P)[r]? = some (rowOf P r) := by
  simp [compile, hr]

-- [helper]
theorem rowOf_even (P : Program) (pc : Nat) (ins : Instr) (h : P[pc]? = some ins) :
    rowOf P (evenRow pc) = instrRow pc ins := by
  have h1 : 1 + 2 * pc ≠ 0 := by omega
  have h2 : (1 + 2 * pc) % 2 = 1 := by omega
  have h3 : (1 + 2 * pc - 1) / 2 = pc := by omega
  simp only [rowOf, evenRow, h1, h2, h3, ↓reduceIte, List.getD_eq_getElem?_getD, h, Option.getD_some]

-- [helper]
theorem rowOf_odd (P : Program) (pc : Nat) : rowOf P (oddRow pc) = .odd pc (evenRow pc) := by
  have h1 : 2 + 2 * pc ≠ 0 := by omega
  have h2 : ¬ (2 + 2 * pc) % 2 = 1 := by omega
  have h3 : (2 + 2 * pc - 2) / 2 = pc := by omega
  simp only [rowOf, oddRow, h1, h2, h3, ↓reduceIte]

-- [helper]
theorem lt_of_get {P : Program} {pc : Nat} {ins : Instr} (h : P[pc]? = some ins) : pc < P.length :=
  (List.getElem?_eq_some_iff.1 h).1

-- [helper]
theorem compile_even (P : Program) (pc : Nat) (ins : Instr) (h : P[pc]? = some ins) :
    (compile P)[evenRow pc]? = some (instrRow pc ins) := by
  have := lt_of_get h
  rw [compile_get P _ (by unfold evenRow; omega), rowOf_even P pc ins h]

-- [helper]
theorem compile_odd (P : Program) (pc : Nat) (h : pc < P.length) :
    (compile P)[oddRow pc]? = some (.odd pc (evenRow pc)) := by
  rw [compile_get P _ (by unfold oddRow; omega), rowOf_odd]

/-- The encoded dispatch of a machine state: the counters on rays 0, 1, 2 at an even beat, the controller at the
    even row of the program counter, sub-state (0, 0). -/
def encS (s : MState) : Glue × CState := (enc (ext s.2) 0, ⟨evenRow s.1, 0, 0⟩)

/-- The odd row of `n`, then the dispatch of `n`: one plain beat. -/
-- [helper]
theorem odd_seg (P : Program) (cs : Fin 5 → Nat) (n : Nat) (hn : n < P.length) :
    Seg (compile P) 1 (enc cs 1, ⟨oddRow n, 0, 0⟩) (enc cs 0, ⟨evenRow n, 0, 0⟩) := by
  have hc := compile_odd P n hn
  have hf : cFwd (compile P) ⟨oddRow n, 0, 0⟩ (dock (enc cs 1)) =
      (cellMap (dock (enc cs 1)), ⟨evenRow n, 0, 0⟩) := by simp [cFwd, hc]
  refine seg_one ?_ ?_
  · rw [gstep_plain _ cs 1 _ _ hf]
    exact Prod.ext (enc_two cs) rfl
  · intro pc; simp [hc]

/-- One instruction, from its dispatch to the next dispatch. -/
-- [helper]
theorem step_seg (P : Program) (hP : WF P) (s s' : MState) (h : mstep P s = some s') :
    Seg (compile P) (cost P s) (encS s) (encS s') := by
  obtain ⟨pc, v⟩ := s
  cases hi : P[pc]? with
  | none => simp [mstep, hi] at h
  | some ins =>
    have hT := hP pc ins hi
    have hrow := compile_even P pc ins hi
    cases ins with
    | halt => simp [mstep, hi] at h
    | inc j n =>
      simp only [mstep, hi, Option.some.injEq] at h
      subst h
      have hn : n < P.length := hT
      have hR : ∀ q, (compile P)[evenRow pc]? ≠ some (.halt q) := by intro q; simp [hrow, instrRow]
      have m := macro_enc_seg (compile P) (ray j) true (ext v) (evenRow pc) (oddRow n) j.isLt (by simp)
        (ext_3 v) (ext_4 v) hR (fun l r w _ => by simp [cFwd, hrow, instrRow])
      have o := odd_seg P (Function.update (ext v) (ray j) (if true then ext v (ray j) + 1 else ext v (ray j) - 1))
        n hn
      have := seg_trans m o
      simp only [↓reduceIte, ext_ray, ext_update] at this
      refine seg_congr this ?_
      simp [cost, hi, macroLen, retDone]
    | dec j n z =>
      obtain ⟨hn, hz⟩ : n < P.length ∧ z < P.length := hT
      have hR : ∀ q, (compile P)[evenRow pc]? ≠ some (.halt q) := by intro q; simp [hrow, instrRow]
      by_cases hv : v j = 0
      · simp only [mstep, hi, hv, ↓reduceIte, Option.some.injEq] at h
        subst h
        have hf : cFwd (compile P) ⟨evenRow pc, 0, 0⟩ (dock (enc (ext v) 0)) =
            (cellMap (dock (enc (ext v) 0)), ⟨oddRow z, 0, 0⟩) := by
          simp [cFwd, hrow, instrRow, enc_minus, ext_ray, hv]
        have d : Seg (compile P) 1 (encS (pc, v)) (enc (ext v) 1, ⟨oddRow z, 0, 0⟩) :=
          seg_one (gstep_plain _ _ 0 _ _ hf) hR
        refine seg_congr (seg_trans d (odd_seg P (ext v) z hz)) ?_
        simp [cost, hi, hv]
      · simp only [mstep, hi, hv, ↓reduceIte, Option.some.injEq] at h
        subst h
        have m := macro_enc_seg (compile P) (ray j) false (ext v) (evenRow pc) (oddRow n) j.isLt
          (fun _ => by rw [ext_ray]; omega) (ext_3 v) (ext_4 v) hR
          (fun l r w hw => by
            have hw' : ¬ (l = 0 ∧ r = 0 ∧ w (rayMinus (ray j)) = 1) := by
              rintro ⟨h1, -, h3⟩
              rcases hw with hw | hw | hw
              · exact absurd hw (by decide)
              · exact hw h1
              · exact hw h3
            simp only [cFwd, hrow, instrRow, hw', ↓reduceIte])
        have o := odd_seg P (Function.update (ext v) (ray j) (if false then ext v (ray j) + 1 else ext v (ray j) - 1))
          n hn
        have := seg_trans m o
        simp only [Bool.false_eq_true, ↓reduceIte, ext_ray, ext_update] at this
        refine seg_congr this ?_
        simp [cost, hi, hv, macroLen, retDone]

/-! ## Runs -/

-- [helper]
theorem mrun_succ (P : Program) (n : Nat) (s s1 : MState) (h : mstep P s = some s1) :
    mrun P (n + 1) s = mrun P n s1 := by simp [mrun, h]

-- [helper]
theorem runTime_succ (P : Program) (n : Nat) (s s1 : MState) (h : mstep P s = some s1) :
    runTime P (n + 1) s = cost P s + runTime P n s1 := by simp [runTime, h]

/-- `n` instructions, from dispatch to dispatch, in `runTime` beats. -/
-- [helper]
theorem run_seg (P : Program) (hP : WF P) :
    ∀ (n : Nat) (s s' : MState), mrun P n s = some s' → Seg (compile P) (runTime P n s) (encS s) (encS s') := by
  intro n
  induction n with
  | zero =>
    intro s s' h
    simp only [mrun, Option.some.injEq] at h
    subst h
    exact seg_refl _ _
  | succ n ih =>
    intro s s' h
    cases hs : mstep P s with
    | none => simp [mrun, hs] at h
    | some s1 =>
      rw [mrun_succ P n s s1 hs] at h
      rw [runTime_succ P n s s1 hs]
      exact seg_trans (step_seg P hP s s1 hs) (ih s1 s' h)

/-- The start row: two plain beats to the dispatch of instruction 0. -/
-- [helper]
theorem start_seg (P : Program) (hne : P ≠ []) (v : Counters) :
    Seg (compile P) 2 (enc (ext v) 0, ⟨0, 0, 0⟩) (encS (0, v)) := by
  have hl : 0 < P.length := List.length_pos_iff.2 hne
  have h0 : (compile P)[0]? = some (.start (oddRow 0)) := by
    rw [compile_get P 0 (by omega)]; simp [rowOf]
  have hf : cFwd (compile P) ⟨0, 0, 0⟩ (dock (enc (ext v) 0)) =
      (cellMap (dock (enc (ext v) 0)), ⟨oddRow 0, 0, 0⟩) := by simp [cFwd, h0]
  have s0 : Seg (compile P) 1 (enc (ext v) 0, ⟨0, 0, 0⟩) (enc (ext v) 1, ⟨oddRow 0, 0, 0⟩) :=
    seg_one (gstep_plain _ _ 0 _ _ hf) (fun pc => by simp [h0])
  exact seg_trans s0 (odd_seg P (ext v) 0 hl)

/-- On a halt row the controller stays: every beat is plain and keeps the state. -/
-- [helper]
theorem halt_stay (C : List CRow) (q : CState) (pc : Nat) (h : C[q.row]? = some (.halt pc)) (cs : Fin 5 → Nat) :
    ∀ m t, (gStep C)^[m] (enc cs t, q) = (enc cs (t + m), q) := by
  intro m
  induction m with
  | zero => intro t; rfl
  | succ m ih =>
    intro t
    have hf : cFwd C q (dock (enc cs t)) = (cellMap (dock (enc cs t)), q) := by
      unfold cFwd; rw [h]
    rw [Function.iterate_succ_apply, gstep_plain C cs t q q hf, ih (t + 1), show t + 1 + m = t + (m + 1) by omega]

-- [helper]
theorem cost_ge (P : Program) (s s1 : MState) (h : mstep P s = some s1) : 2 ≤ cost P s := by
  obtain ⟨pc, v⟩ := s
  cases hi : P[pc]? with
  | none => simp [mstep, hi] at h
  | some ins =>
    cases ins with
    | inc j n => simp [cost, hi]
    | dec j n z => simp only [cost, hi]; split_ifs <;> omega
    | halt => simp [mstep, hi] at h

-- [helper]
theorem runTime_ge (P : Program) : ∀ (n : Nat) (s s' : MState), mrun P n s = some s' → 2 * n ≤ runTime P n s := by
  intro n
  induction n with
  | zero => intro _ _ _; simp [runTime]
  | succ n ih =>
    intro s s' h
    cases hs : mstep P s with
    | none => simp [mrun, hs] at h
    | some s1 =>
      rw [mrun_succ P n s s1 hs] at h
      rw [runTime_succ P n s s1 hs]
      have := ih s1 s' h
      have := cost_ge P s s1 hs
      omega

/-- In a well-formed program, a state on an instruction that is not a halt has a next state, also on an
    instruction. -/
-- [helper]
theorem step_total (P : Program) (hP : WF P) (s : MState) (hs : s.1 < P.length) (hh : ¬ IsHalt P s.1) :
    ∃ s1, mstep P s = some s1 ∧ s1.1 < P.length := by
  obtain ⟨pc, v⟩ := s
  have hi : P[pc]? = some P[pc] := List.getElem?_eq_getElem hs
  have hT := hP pc _ hi
  revert hT hh
  generalize P[pc] = ins at hi
  intro hh hT
  cases ins with
  | halt => exact absurd hi hh
  | inc j n => exact ⟨(n, Function.update v j (v j + 1)), by simp [mstep, hi], hT⟩
  | dec j n z =>
    by_cases hv : v j = 0
    · exact ⟨(z, v), by simp [mstep, hi, hv], hT.2⟩
    · exact ⟨(n, Function.update v j (v j - 1)), by simp [mstep, hi, hv], hT.1⟩

-- [helper]
theorem run_total (P : Program) (hP : WF P) :
    ∀ (n : Nat) (s : MState), s.1 < P.length →
      (∃ s', mrun P n s = some s' ∧ s'.1 < P.length) ∨ (∃ m s', mrun P m s = some s' ∧ IsHalt P s'.1) := by
  intro n
  induction n with
  | zero => intro s hs; exact Or.inl ⟨s, rfl, hs⟩
  | succ n ih =>
    intro s hs
    by_cases hh : IsHalt P s.1
    · exact Or.inr ⟨0, s, rfl, hh⟩
    · obtain ⟨s1, h1, hl⟩ := step_total P hP s hs hh
      rcases ih s1 hl with ⟨s', h', hl'⟩ | ⟨m, s', h', hh'⟩
      · exact Or.inl ⟨s', by rw [mrun_succ P n s s1 h1]; exact h', hl'⟩
      · exact Or.inr ⟨m + 1, s', by rw [mrun_succ P m s s1 h1]; exact h', hh'⟩

/-! ## The honeycomb under the compiled controller -/

/-- One beat of the coupled system with the compiled controller: `cFwd` on the origin (frame `mat5Id`), `L` on every
    other cell, then the stream `S` along the code's frames. -/
def hStep (C : List CRow) (p : Config × CState) : Config × CState :=
  (stream mat5Mul counterFrame oppSlot
      (fun h => if h = mat5Id then (cFwd C p.2 (p.1 mat5Id)).1 else cellMap (p.1 h)),
    (cFwd C p.2 (p.1 mat5Id)).2)

/-- The compiled controller writes only on the five rays' slots. -/
-- [helper]
theorem cfwd_off (C : List CRow) (q : CState) (v : Dock) (hv : ∀ s, ¬ IsRaySlot s → v s = 0) (s : Fin 24)
    (hs : ¬ IsRaySlot s) : (cFwd C q v).1 s = 0 := by
  unfold cFwd
  split
  · exact cellMap_off v hv s hs
  · exact cellMap_off v hv s hs
  · exact macro_off v _ _ _ _ _ _ hv s hs
  · split_ifs
    · exact cellMap_off v hv s hs
    · exact macro_off v _ _ _ _ _ _ hv s hs
  · exact cellMap_off v hv s hs

-- [helper]
theorem h_onRays (C : List CRow) (y : Config) (q : CState) (hy : OnRays y) : OnRays (hStep C (y, q)).1 := by
  have hv : ∀ s, ¬ IsRaySlot s → y mat5Id s = 0 := by
    intro s hs; by_contra h; obtain ⟨r, n, -, hr⟩ := hy _ _ h; exact hs ⟨r, hr⟩
  intro h s hne
  simp only [hStep, stream] at hne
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
    have hs : IsRaySlot s := by by_contra hs; exact hne (cfwd_off C q _ hv s hs)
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
theorem h_restrict (C : List CRow) (y : Config) (q : CState) (hy : OnRays y) :
    gStep C (restrict y, q) = (restrict (hStep C (y, q)).1, (hStep C (y, q)).2) := by
  have hd := dock_restrict y hy
  refine Prod.ext ?_ (by simp [hStep, gStep, hd])
  funext r n
  have e1 : rayCell r (n - 1) = mat5Id ↔ n - 1 = 0 := ⟨cell_id r _, fun h => by rw [h]; rfl⟩
  have e2 : rayCell r (n + 1) = mat5Id ↔ n + 1 = 0 := ⟨cell_id r _, fun h => by rw [h]; rfl⟩
  have c1 : mat5Mul (rayCell r n) (counterFrame (oppSlot (rayPlus r))) = rayCell r (n - 1) := by
    rw [opp_plus]; exact cell_pred r n
  have c2 : mat5Mul (rayCell r n) (counterFrame (oppSlot (rayMinus r))) = rayCell r (n + 1) := by
    rw [opp_minus]; exact cell_succ r n
  simp only [restrict, hStep, stream, gStep, hd, c1, c2, rayOut, e1, e2]
  by_cases h1 : n - 1 = 0 <;> by_cases h2 : n + 1 = 0 <;> simp [h1, h2, cellMap_plus, cellMap_minus]

/-- The reduction for the compiled controller, run by run: on configurations on the five rays, `k` beats of the
    honeycomb read off the rays are `k` beats of the glued system. -/
-- [helper]
theorem h_run (C : List CRow) (k : Nat) : ∀ (y : Config) (q : CState), OnRays y →
    OnRays ((hStep C)^[k] (y, q)).1 ∧
      (gStep C)^[k] (restrict y, q) = (restrict ((hStep C)^[k] (y, q)).1, ((hStep C)^[k] (y, q)).2) := by
  induction k with
  | zero => intro y q hy; exact ⟨hy, rfl⟩
  | succ k ih =>
    intro y q hy
    have := ih (hStep C (y, q)).1 (hStep C (y, q)).2 (h_onRays C y q hy)
    rw [Prod.mk.eta] at this
    simp only [Function.iterate_succ_apply, h_restrict C y q hy]
    exact this

/-- The honeycomb run, read on the honeycomb, from the glued run of a seed. -/
-- [helper]
theorem h_of_glue (C : List CRow) (k : Nat) (v w : Fin 5 → Nat) (q q' : CState)
    (h : (gStep C)^[k] (enc v 0, q) = (enc w 0, q')) :
    (hStep C)^[k] (seed v, q) = (seed w, q') := by
  obtain ⟨hon, hrun⟩ := h_run C k (seed v) q (seed_onRays _)
  rw [restrict_seed, h] at hrun
  have e1 : restrict ((hStep C)^[k] (seed v, q)).1 = restrict (seed w) := by
    rw [restrict_seed]; exact (Prod.mk.inj hrun).1.symm
  exact Prod.ext (faithful _ _ hon (seed_onRays _) e1) (Prod.mk.inj hrun).2.symm

/-- The controller state of the honeycomb run is the glued run's. -/
-- [helper]
theorem h_ctrl (C : List CRow) (k : Nat) (v : Fin 5 → Nat) (q : CState) :
    ((hStep C)^[k] (seed v, q)).2 = ((gStep C)^[k] (enc v 0, q)).2 := by
  obtain ⟨-, hrun⟩ := h_run C k (seed v) q (seed_onRays _)
  rw [restrict_seed] at hrun
  rw [hrun]

/-! ## Halting -/

/-- The machine halts from `(0, v)`: some run reaches a halt instruction. -/
def MachineHalts (x : Program × Counters) : Prop :=
  ∃ n s', mrun x.1 n (0, x.2) = some s' ∧ IsHalt x.1 s'.1

/-- The honeycomb controller compiled from the program, started on the encoded seed of `v`, reaches a halt row. -/
def HoneycombHalts (x : Program × Counters) : Prop :=
  ∃ T pc, (compile x.1)[((hStep (compile x.1))^[T] (seed (ext x.2), ⟨0, 0, 0⟩)).2.row]? = some (.halt pc)

/-- A program the compiler accepts: well formed and nonempty. -/
def Valid (x : Program × Counters) : Prop := WF x.1 ∧ x.1 ≠ []

/-! ## Bennett's program as an instance -/

/-- `BENNETT_PROGRAM` of `code/compute/counter-compiler.ts`. -/
def bennettProgram : Program :=
  [.dec 0 1 4, .inc 1 2, .inc 1 3, .inc 2 0, .dec 2 5 6, .inc 0 4, .halt]

/-- The counters `(a, b, c)`. -/
def cv3 (a b c : Nat) : Counters := fun k => if k = 0 then a else if k = 1 then b else c

-- [helper]
theorem ext_cv3 (a b c : Nat) : ext (cv3 a b c) = cv a b c := by
  funext k; fin_cases k <;> rfl

-- [helper]
theorem upd3_0 (a b c x : Nat) : Function.update (cv3 a b c) 0 x = cv3 x b c := by
  funext k; fin_cases k <;> simp [cv3]
-- [helper]
theorem upd3_1 (a b c x : Nat) : Function.update (cv3 a b c) 1 x = cv3 a x c := by
  funext k; fin_cases k <;> simp [cv3]
-- [helper]
theorem upd3_2 (a b c x : Nat) : Function.update (cv3 a b c) 2 x = cv3 a b x := by
  funext k; fin_cases k <;> simp [cv3]

-- [helper]
theorem bennett_wf : WF bennettProgram := by
  intro i ins h
  have hl := lt_of_get h
  have hv : bennettProgram.length = 7 := rfl
  rw [hv] at hl ⊢
  have hi : i = 0 ∨ i = 1 ∨ i = 2 ∨ i = 3 ∨ i = 4 ∨ i = 5 ∨ i = 6 := by omega
  rcases hi with rfl | rfl | rfl | rfl | rfl | rfl | rfl <;>
    (simp only [bennettProgram, List.getElem?_cons_succ, List.getElem?_cons_zero, Option.some.injEq] at h
     subst h
     simp [Targets])

/-- Loop 1, one iteration: `(a + 1, b, c)` to `(a, b + 2, c + 1)` in 4 steps and `4a + 8b + 4c + 52` beats. -/
-- [helper]
theorem bm_loop1_step (a b c : Nat) :
    mrun bennettProgram 4 (0, cv3 (a + 1) b c) = some (0, cv3 a (b + 2) (c + 1)) ∧
      runTime bennettProgram 4 (0, cv3 (a + 1) b c) = 4 * a + 8 * b + 4 * c + 52 := by
  have s1 : mstep bennettProgram (0, cv3 (a + 1) b c) = some (1, cv3 a b c) := by
    simp [mstep, bennettProgram, cv3, upd3_0]
  have s2 : mstep bennettProgram (1, cv3 a b c) = some (2, cv3 a (b + 1) c) := by
    simp [mstep, bennettProgram, cv3, upd3_1]
  have s3 : mstep bennettProgram (2, cv3 a (b + 1) c) = some (3, cv3 a (b + 2) c) := by
    simp [mstep, bennettProgram, cv3, upd3_1]
  have s4 : mstep bennettProgram (3, cv3 a (b + 2) c) = some (0, cv3 a (b + 2) (c + 1)) := by
    simp [mstep, bennettProgram, cv3, upd3_2]
  refine ⟨by rw [mrun_succ _ _ _ _ s1, mrun_succ _ _ _ _ s2, mrun_succ _ _ _ _ s3, mrun_succ _ _ _ _ s4]; rfl, ?_⟩
  rw [runTime_succ _ _ _ _ s1, runTime_succ _ _ _ _ s2, runTime_succ _ _ _ _ s3, runTime_succ _ _ _ _ s4]
  simp [cost, bennettProgram, cv3, runTime]
  ring

-- [helper]
theorem mrun_add (P : Program) (n m : Nat) (s s1 : MState) (h : mrun P n s = some s1) :
    mrun P (n + m) s = mrun P m s1 ∧ runTime P (n + m) s = runTime P n s + runTime P m s1 := by
  induction n generalizing s with
  | zero =>
    simp only [mrun, Option.some.injEq] at h
    subst h
    simp [runTime]
  | succ n ih =>
    cases hs : mstep P s with
    | none => simp [mrun, hs] at h
    | some s2 =>
      rw [mrun_succ P n s s2 hs] at h
      obtain ⟨h1, h2⟩ := ih s2 h
      rw [show n + 1 + m = (n + m) + 1 by omega, mrun_succ P _ s s2 hs, runTime_succ P _ s s2 hs,
        runTime_succ P n s s2 hs, h1, h2]
      exact ⟨rfl, by ring⟩

-- [helper]
theorem bm_loop1 (a : Nat) : ∀ b c : Nat,
    mrun bennettProgram (4 * a) (0, cv3 a b c) = some (0, cv3 0 (b + 2 * a) (c + a)) ∧
      runTime bennettProgram (4 * a) (0, cv3 a b c) = 12 * a * a + 8 * a * b + 4 * a * c + 40 * a := by
  induction a with
  | zero => intro b c; simp [mrun, runTime]
  | succ a ih =>
    intro b c
    obtain ⟨h1, t1⟩ := bm_loop1_step a b c
    obtain ⟨h2, t2⟩ := ih (b + 2) (c + 1)
    obtain ⟨e1, e2⟩ := mrun_add bennettProgram 4 (4 * a) _ _ h1
    rw [show 4 * (a + 1) = 4 + 4 * a by ring, e1, h2, e2, t1, t2,
      show b + 2 + 2 * a = b + 2 * (a + 1) by ring, show c + 1 + a = c + (a + 1) by ring]
    exact ⟨rfl, by ring⟩

-- [helper]
theorem bm_loop2 (c : Nat) : ∀ a b : Nat,
    mrun bennettProgram (2 * c) (4, cv3 a b c) = some (4, cv3 (a + c) b 0) ∧
      runTime bennettProgram (2 * c) (4, cv3 a b c) = 4 * a * c + 4 * c * c + 20 * c := by
  induction c with
  | zero => intro a b; simp [mrun, runTime]
  | succ c ih =>
    intro a b
    have s1 : mstep bennettProgram (4, cv3 a b (c + 1)) = some (5, cv3 a b c) := by
      simp [mstep, bennettProgram, cv3, upd3_2]
    have s2 : mstep bennettProgram (5, cv3 a b c) = some (4, cv3 (a + 1) b c) := by
      simp [mstep, bennettProgram, cv3, upd3_0]
    have h1 : mrun bennettProgram 2 (4, cv3 a b (c + 1)) = some (4, cv3 (a + 1) b c) := by
      rw [mrun_succ _ _ _ _ s1, mrun_succ _ _ _ _ s2]; rfl
    have t1 : runTime bennettProgram 2 (4, cv3 a b (c + 1)) = 4 * a + 4 * c + 24 := by
      rw [runTime_succ _ _ _ _ s1, runTime_succ _ _ _ _ s2]
      simp [cost, bennettProgram, cv3, runTime]
      ring
    obtain ⟨h2, t2⟩ := ih (a + 1) b
    obtain ⟨e1, e2⟩ := mrun_add bennettProgram 2 (2 * c) _ _ h1
    rw [show 2 * (c + 1) = 2 + 2 * c by ring, e1, h2, e2, t1, t2, show a + 1 + c = a + (c + 1) by ring]
    exact ⟨rfl, by ring⟩

/-- Bennett's program on the machine: `(c1, c2, 0)` reaches the halt at instruction 6 with `(c1, c2 + 2 c1, 0)` after
    `6 c1 + 2` steps, in `bennettTime c1 c2 - 2` beats. -/
-- [helper]
theorem bm_run (c1 c2 : Nat) :
    mrun bennettProgram (6 * c1 + 2) (0, cv3 c1 c2 0) = some (6, cv3 c1 (c2 + 2 * c1) 0) ∧
      2 + runTime bennettProgram (6 * c1 + 2) (0, cv3 c1 c2 0) = bennettTime c1 c2 := by
  obtain ⟨h1, t1⟩ := bm_loop1 c1 c2 0
  have z1 : mstep bennettProgram (0, cv3 0 (c2 + 2 * c1) (0 + c1)) = some (4, cv3 0 (c2 + 2 * c1) (0 + c1)) := by
    simp [mstep, bennettProgram, cv3]
  obtain ⟨h2, t2⟩ := bm_loop2 (0 + c1) 0 (c2 + 2 * c1)
  have z2 : mstep bennettProgram (4, cv3 (0 + (0 + c1)) (c2 + 2 * c1) 0) =
      some (6, cv3 (0 + (0 + c1)) (c2 + 2 * c1) 0) := by
    simp [mstep, bennettProgram, cv3]
  have h3 : mrun bennettProgram 1 (0, cv3 0 (c2 + 2 * c1) (0 + c1)) = some (4, cv3 0 (c2 + 2 * c1) (0 + c1)) := by
    rw [mrun_succ _ _ _ _ z1]; rfl
  have h5 : mrun bennettProgram 1 (4, cv3 (0 + (0 + c1)) (c2 + 2 * c1) 0) =
      some (6, cv3 (0 + (0 + c1)) (c2 + 2 * c1) 0) := by
    rw [mrun_succ _ _ _ _ z2]; rfl
  obtain ⟨a1, b1⟩ := mrun_add bennettProgram (4 * c1) 1 _ _ h1
  rw [h3] at a1
  obtain ⟨a2, b2⟩ := mrun_add bennettProgram (4 * c1 + 1) (2 * (0 + c1)) _ _ a1
  rw [h2] at a2
  obtain ⟨a3, b3⟩ := mrun_add bennettProgram (4 * c1 + 1 + 2 * (0 + c1)) 1 _ _ a2
  rw [h5] at a3
  have hn : 4 * c1 + 1 + 2 * (0 + c1) + 1 = 6 * c1 + 2 := by ring
  rw [hn] at a3 b3
  refine ⟨by rw [a3]; simp, ?_⟩
  rw [b3, b2, b1, t1, t2]
  have r1 : runTime bennettProgram 1 (0, cv3 0 (c2 + 2 * c1) (0 + c1)) = 2 := by
    rw [runTime_succ _ _ _ _ z1]; simp [cost, bennettProgram, cv3, runTime]
  have r2 : runTime bennettProgram 1 (4, cv3 (0 + (0 + c1)) (c2 + 2 * c1) 0) = 2 := by
    rw [runTime_succ _ _ _ _ z2]; simp [cost, bennettProgram, cv3, runTime]
  rw [r1, r2]
  unfold bennettTime
  ring

/-! ## The bridge to `code/compute/counter-compiler.ts` -/

/-- An instruction as the export codes it. -/
def instrCode : Instr → List Nat
  | .inc j n => [0, j.val, n, 0]
  | .dec j n z => [1, j.val, n, z]
  | .halt => [2, 0, 0, 0]

/-- A counter index read from a code. -/
def toFin3 (a : Nat) : Fin 3 := ⟨a % 3, Nat.mod_lt _ (by decide)⟩

/-- One instruction from its code. -/
def decodeInstr (k a b c : Nat) : Instr :=
  if k = 0 then .inc (toFin3 a) b else if k = 1 then .dec (toFin3 a) b c else .halt

/-- A program from its code, 4 entries per instruction. -/
def decodeProgram : List Nat → Program
  | k :: a :: b :: c :: rest => decodeInstr k a b c :: decodeProgram rest
  | _ => []

/-- A compiled row as the export codes it. -/
def cRowCode : CRow → List Nat
  | .start n => [0, n, 0, 0, 0]
  | .odd pc n => [1, pc, n, 0, 0]
  | .inc pc j e => [2, pc, j.val, e, 0]
  | .dec pc j e z => [3, pc, j.val, e, z]
  | .halt pc => [4, pc, 0, 0, 0]

/-- The programs of `Vibe.Generated.CounterCompiler`. -/
def bridgePrograms : List Program := Generated.counterCompilerPrograms.map decodeProgram

/-- Bridge for `Vibe.Generated.CounterCompiler`: the six programs decode faithfully (they code back to the table),
    the first is `bennettProgram`, `compile` of each gives the rows `compileProgram` of
    `code/compute/counter-compiler.ts` gives, `MACRO_SCHEDULES` are the schedules `firstSym`, `launchG`,
    `ret1Sym`, `retDone`, `ret2Sym` (INC then DEC), and counter `j` lives on ray `j`'s slots. This ties Lean's
    `compile` to the code's tables on these six programs only; it is not a proof of `compileProgram` or of the
    code's macro beat in general. -/
theorem gen_counter_compiler_eq :
    bridgePrograms.map (fun P => P.flatMap instrCode) = Generated.counterCompilerPrograms ∧
    bridgePrograms.head? = some bennettProgram ∧
    bridgePrograms.map (fun P => (compile P).flatMap cRowCode) = Generated.counterCompilerRows ∧
    Generated.counterCompilerSchedules =
      [(firstSym true).val, launchG true, (ret1Sym true).val, retDone true, (ret2Sym true).val,
        (firstSym false).val, launchG false, (ret1Sym false).val, retDone false, (ret2Sym false).val] ∧
    (List.finRange 3).map (fun j => ((rayPlus (ray j)).val, (rayMinus (ray j)).val)) =
      Generated.counterCompilerLines :=
  ⟨by decide +kernel, by decide +kernel, by decide +kernel, by decide +kernel, by decide +kernel⟩

/-! ## The headline theorems -/

/-- Headline (one instruction): for every well-formed program and machine state with a next state, the glued
    system under the compiled controller goes from the encoded dispatch of the state to that of the next state in
    exactly `cost` beats (`inc` `4c + 12`, `dec` `2` on a zero test and `4c + 8` otherwise), and never on a halt row. -/
theorem thm_universality_step (P : Program) (hP : WF P) (s s' : MState) (h : mstep P s = some s') :
    Seg (compile P) (cost P s) (encS s) (encS s') ∧
      cost P s = match P[s.1]? with
        | some (.inc j _) => 4 * s.2 j + 12
        | some (.dec j _ _) => if s.2 j = 0 then 2 else 4 * s.2 j + 8
        | _ => 0 :=
  ⟨step_seg P hP s s' h, rfl⟩

/-- Headline (`n` instructions on the glued system): if the interpreter takes `n` steps from `s` to `s'`, the glued
    system goes from the encoded dispatch of `s` to that of `s'` in `runTime P n s` beats, the sum of the step costs,
    never on a halt row. -/
theorem thm_universality_glued (P : Program) (hP : WF P) (n : Nat) (s s' : MState) (h : mrun P n s = some s') :
    Seg (compile P) (runTime P n s) (encS s) (encS s') :=
  run_seg P hP n s s' h

/-- Headline (every 3-counter program on the honeycomb): for a well-formed nonempty program and counters `v`, if the
    interpreter takes `n` steps from `(0, v)` to `(pc', v')`, then the coupled system (the compiled controller on the
    origin, `U_rev` on every other cell) takes the encoded seed of `v` at the start row to the encoded seed of `v'` at
    the dispatch of `pc'` in exactly `2 + runTime P n (0, v)` beats; and if `pc'` is a halt instruction, the
    controller stays on that halt row at every later beat. -/
theorem thm_universality_honeycomb (P : Program) (hP : WF P) (hne : P ≠ []) (v : Counters) (n : Nat) (s' : MState)
    (h : mrun P n (0, v) = some s') :
    (hStep (compile P))^[2 + runTime P n (0, v)] (seed (ext v), ⟨0, 0, 0⟩) =
        (seed (ext s'.2), ⟨evenRow s'.1, 0, 0⟩) ∧
      (IsHalt P s'.1 → ∀ m, ((hStep (compile P))^[2 + runTime P n (0, v) + m] (seed (ext v), ⟨0, 0, 0⟩)).2 =
        ⟨evenRow s'.1, 0, 0⟩) := by
  have hseg := seg_trans (start_seg P hne v) (run_seg P hP n (0, v) s' h)
  refine ⟨h_of_glue _ _ _ _ _ _ hseg.1, fun hh m => ?_⟩
  rw [h_ctrl, Nat.add_comm _ m, Function.iterate_add_apply, hseg.1]
  unfold encS
  have hr := compile_even P s'.1 .halt hh
  rw [halt_stay (compile P) ⟨evenRow s'.1, 0, 0⟩ s'.1 (by simpa [instrRow] using hr) (ext s'.2) m 0]

/-- Headline (halting): for a well-formed nonempty program, the machine halts from `(0, v)` iff the compiled
    honeycomb controller, started on the encoded seed of `v`, ever reaches a halt row. -/
theorem thm_universality_halting (P : Program) (hP : WF P) (hne : P ≠ []) (v : Counters) :
    MachineHalts (P, v) ↔ HoneycombHalts (P, v) := by
  constructor
  · rintro ⟨n, s', h, hh⟩
    refine ⟨2 + runTime P n (0, v), s'.1, ?_⟩
    rw [(thm_universality_honeycomb P hP hne v n s' h).1]
    have := compile_even P s'.1 .halt hh
    simpa [instrRow] using this
  · rintro ⟨T, pc, hT⟩
    by_contra hno
    have hl : 0 < P.length := List.length_pos_iff.2 hne
    rcases run_total P hP T (0, v) hl with ⟨s', h, -⟩ | hm
    · have hseg := seg_trans (start_seg P hne v) (run_seg P hP T (0, v) s' h)
      have hge := runTime_ge P T (0, v) s' h
      have hlive := hseg.2 T (by omega)
      simp only at hT
      rw [h_ctrl] at hT
      exact hlive pc hT
    · exact hno hm

/-- Headline (undecidability, as a reduction only): for any class `Dec` of deciders on (program, counters), if no
    decider in `Dec` decides the halting of the accepted 3-counter programs (Minsky's theorem, stated here as the
    hypothesis `hMinsky`, never assumed as an axiom), then none decides whether the compiled honeycomb controller
    reaches a halt row. The reduction is the identity on inputs, since the compiler and the seed are part of the
    honeycomb's definition. -/
theorem thm_universality_undecidable_of (Dec : (Program × Counters → Bool) → Prop)
    (hMinsky : ∀ f, Dec f → ¬ ∀ x, Valid x → (f x = true ↔ MachineHalts x)) :
    ∀ f, Dec f → ¬ ∀ x, Valid x → (f x = true ↔ HoneycombHalts x) := by
  intro f hf h
  apply hMinsky f hf
  intro x hx
  rw [h x hx]
  exact (thm_universality_halting x.1 hx.1 hx.2 x.2).symm

/-- Headline (Bennett's program as one instance): compiled, `BENNETT_PROGRAM` takes the encoded seed of
    `(c1, c2, 0)` (the seed of `thm_bennett_counter`) to the encoded seed of `(c1, c2 + 2 c1, 0)` at the halt row of
    instruction 6 in exactly `bennettTime c1 c2 = 16 c1² + 8 c1 c2 + 60 c1 + 6` beats, the time of
    `thm_bennett_counter`, and stays on that halt row. -/
theorem thm_universality_bennett (c1 c2 : Nat) :
    (hStep (compile bennettProgram))^[bennettTime c1 c2] (seed (cv c1 c2 0), ⟨0, 0, 0⟩) =
        (seed (cv c1 (c2 + 2 * c1) 0), ⟨evenRow 6, 0, 0⟩) ∧
      IsHalt bennettProgram 6 ∧ WF bennettProgram := by
  obtain ⟨h, ht⟩ := bm_run c1 c2
  have := (thm_universality_honeycomb bennettProgram bennett_wf (by simp [bennettProgram]) _ _ _ h).1
  rw [ht, ext_cv3, ext_cv3] at this
  exact ⟨this, rfl, bennett_wf⟩

end CounterUniversality3434

end Compute

end Vibe
