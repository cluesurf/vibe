import Vibe.Base.D4Roots
import Vibe.Base.Fin24
import Vibe.Base.RealAnalysis
import Vibe.Base.MathlibBridges
import Mathlib.Algebra.BigOperators.Fin
import Mathlib.Algebra.BigOperators.Group.Finset.Basic
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Data.Finset.Basic
import Mathlib.Data.Fintype.BigOperators
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.NormNum
import Mathlib.Tactic.Ring

/-!
# Vibe Theory: Reversible Fluidic Junctions, 24-Port `{3,4,3,4}` Pulse Routing, and Landauer Conservation

Scope: Conservative Fredkin fluidic bijection and particle conservation, 3-water carry-junction invariants, 24-port D_4 pulse-router involution, Gray-code reversibility, Landauer zero-dissipation vs erasure bounds, and exact time reversal.
Does not prove: Noise-free physical fluidic hardware fabrication or macroscopic thermodynamic irreversibility without coarse-graining.

Plain Lean `4.35.0` + Mathlib `v4.35.0` formal verification module bridging conservative fluidic
pulse switching (Fredkin junctions, 3-water carry and full-adder circuits, Gray-code Hamiltonian
rings, and 24-port `D_4` honeycomb pulse docks) to exact thermodynamic reversibility and Landauer
bounds.

## Epistemic Scope Ledger (Tier A / Tier B / Tier C)

- **Tier A (Six Unconditional Machine-Checked Headline Theorems Below, zero placeholders, zero
  custom postulates, zero kernel-bypass tactics, zero classical-open imports):**
  1. **`Vibe.ReversibleFluidicAndHoneycombPulseComputer.thm_rfp_fredkin_fluidic_bijection_and_conservation`**:
     Constructs the exact 3-port conservative Fredkin fluidic switch `rfpFredkin` on
     `Bool × Bool × Bool`: proves involution `rfpFredkin (rfpFredkin x) = x`, exact fluid-quanta
     conservation `rfpPop3 (rfpFredkin x) = rfpPop3 x`, exact parity conservation
     `rfpXor3 (rfpFredkin x) = rfpXor3 x`, universal NOT, FANOUT, and AND embeddings with constant
     ancillae, and sharp non-injectivity collision witnesses for irreversible 2-to-1 fluidic AND
     and NAND gates.
  2. **`Vibe.ReversibleFluidicAndHoneycombPulseComputer.thm_rfp_three_water_carry_junction_conservation`**:
     Constructs the 4-port closed-circulation 3-water fluidic carry junction `rfpCarry4` (3 pure
     Fredkin gates on `RfpState4`) and proves strict bijectivity (`rfpCarry4Inv ∘ rfpCarry4 = id`,
     `rfpCarry4 ∘ rfpCarry4Inv = id`), exact 4-port fluid-quanta conservation on all 16 states,
     and exact binary majority carry `carry = rfpMaj3 a b c` on `anc = false`. Proves the exact
     4-port pigeonhole obstruction showing no conservative bijection on `4` ports can output both
     `sum` and `carry` on fixed output ports `(w0, w1)` with `anc = false`, and constructs the
     minimal 5-port closed-circulation 3-water fluidic full adder `rfpAdder5` (6 pure Fredkin gates
     on `RfpState5`) with strict bijectivity, exact 5-port fluid-quanta conservation on all 32
     states, and exact full-adder arithmetic `sum = a XOR b XOR c` and `carry = rfpMaj3 a b c` on
     `(anc0, anc1) = (false, true)`.
  3. **`Vibe.ReversibleFluidicAndHoneycombPulseComputer.thm_rfp_d4_24port_pulse_router_involution_and_charge`**:
     Defines the 24-port `D_4` antipodal root system `rfpRoot24` from `Vibe.Base.D4.posRoot`
     (12 antipodal root lines `(2k, 2k+1)`, squared norm `2`, partitioned into 4 disjoint 6-port
     control-target blocks) and the state-dependent controlled ternary Fredkin dock router
     `rfpDockRouter` on `Fin 24 → ℤ`: proves strict involution `rfpDockRouter (rfpDockRouter s) = s`,
     ternary tone closure in `{-1, 0, +1}`, exact charge conservation `∑ s_i`, exact activity
     conservation `∑ |s_i|`, exact `L^2` norm conservation `∑ s_i^2`, exact active-port count
     invariance via `Vibe.Base.Fin24.countPred24`, and a concrete nontrivial scattering witness
     `rfpDockRouter s ≠ s`.
  4. **`Vibe.ReversibleFluidicAndHoneycombPulseComputer.thm_rfp_gray_code_hamiltonian_reversibility`**:
     Proves exact arbitrary-width `n`-bit binary reflected Gray code bijectivity
     (`rfpGrayVecDec (rfpGrayVecEnc b) = b`, `rfpGrayVecEnc (rfpGrayVecDec g) = g`), proves the
     exact arbitrary-width (`n ≥ 1`) cyclic unit-Hamming step theorem (every binary increment flips
     strictly one Gray bit), and exhaustively certifies the concrete `4`-bit (`Fin 16`) and
     `6`-bit (`Fin 64`) cyclic Hamiltonian Gray rings with exact Hamming distance `1` at every step.
  5. **`Vibe.ReversibleFluidicAndHoneycombPulseComputer.thm_rfp_landauer_zero_dissipation_vs_erasure_bound`**:
     Proves over `ℝ` that any finite bijection `e : Fin N ≃ Fin N` conserves fine-grained Shannon
     entropy identically (`ΔH = 0`, zero Landauer heat export `Q_L = 0`) for every probability
     distribution and specifically the uniform distribution `1 / N`, whereas an explicit 2-to-1
     collapse `Fin (M + M) → Fin M` (`M ≥ 1`) pushes the uniform distribution onto `1 / M` and
     decreases Shannon entropy by exact `Real.log 2 > 0`, forcing environment entropy export
     `ΔS_env ≥ Real.log 2 > 0` and Landauer heat dissipation `Q_L ≥ kT * Real.log 2 > 0`.
  6. **`Vibe.ReversibleFluidicAndHoneycombPulseComputer.thm_rfp_exact_time_reversal_and_coarse_entropy_return`**:
     Proves for any bijective collision `C : α ≃ α` and bijective streaming `S : α ≃ α` that
     `T`-step forward evolution `(S ∘ C)^T` followed by `T`-step exact reversal `(C⁻¹ ∘ S⁻¹)^T`
     restores every microstate identically (`0` drift), retraces every intermediate state at
     `k ≤ T`, and restores every coarse-grained spatial entropy functional `H_coarse` identically
     to `H_coarse(x_0)`, contrasted with a concrete leaky irreversible gate where no pseudo-inverse
     can recover all states for any `T ≥ 1`.

- **Tier B (Zero-Dependency Zero-PRNG Rust Engine & Interactive WebGPU Simulator):**
  `code/compute/physics/reversible-fluidic-pulse-rust/` and `view/reversible-pulse-sim.html` verify
  exhaustive Fredkin/Toffoli/Margolus/3-water junctions, 4-bit Bennett-uncomputed ripple addition,
  `16 × 16` 24-port `D_4` forward-and-reverse dynamics (`500 + 500` beats), `16`-bit (`65,536`-step)
  Gray-ring Aquarius swirl capacitor vs leaky-AND negative control, and exact `ℤ[ζ_9][1/6]`
  24-port quantum-pulse reversal.

- **Tier C (Explicit Open Boundary):**
  Physical microfluidic viscosity, capillary meniscus hysteresis, thermal noise floors, and
  macroscopic Continuum Navier-Stokes dissipation lie outside the discrete conservative algebraic
  and cellular-automaton theorems proved here.
-/

set_option autoImplicit false

namespace Vibe
namespace ReversibleFluidicAndHoneycombPulseComputer

/-! ## Section 1: Conservative Fredkin Fluidic Switch & Irreversible Gate Obstruction -/

/-- Convert a Boolean fluid-pulse presence indicator into `{0, 1}`. -/
def rfpB2n (b : Bool) : ℕ :=
  if b then 1 else 0

/-- Total pulse count across a 3-port fluidic junction. -/
def rfpPop3 (x : Bool × Bool × Bool) : ℕ :=
  rfpB2n x.1 + rfpB2n x.2.1 + rfpB2n x.2.2

/-- Total parity across a 3-port fluidic junction. -/
def rfpXor3 (x : Bool × Bool × Bool) : Bool :=
  xor (xor x.1 x.2.1) x.2.2

/-- Exact 3-port conservative Fredkin fluidic switch: swaps target ports `(a, b)` iff control `c`
    carries a pulse. -/
def rfpFredkin (x : Bool × Bool × Bool) : Bool × Bool × Bool :=
  if x.1 then (x.1, x.2.2, x.2.1) else (x.1, x.2.1, x.2.2)

/-- Irreversible 2-to-1 fluidic AND collision gate. -/
def rfpIrrevAnd (x : Bool × Bool) : Bool :=
  x.1 && x.2

/-- Irreversible 2-to-1 fluidic NAND collision gate. -/
def rfpIrrevNand (x : Bool × Bool) : Bool :=
  !(x.1 && x.2)

/-- Headline Theorem 1 (Conservative Fredkin Fluidic Switch Bijection, Conservation & Universality):
    The 3-port Fredkin switch `rfpFredkin` is an exact involution conserving pulse count and parity,
    universally embeds NOT, FANOUT, and AND via constant ancillae, and strictly separates from
    non-injective irreversible 2-to-1 AND and NAND gates. -/
theorem thm_rfp_fredkin_fluidic_bijection_and_conservation :
    (∀ x : Bool × Bool × Bool, rfpFredkin (rfpFredkin x) = x) ∧
    (∀ x : Bool × Bool × Bool, rfpPop3 (rfpFredkin x) = rfpPop3 x) ∧
    (∀ x : Bool × Bool × Bool, rfpXor3 (rfpFredkin x) = rfpXor3 x) ∧
    (∀ a : Bool,
      (rfpFredkin (a, true, false)).2.1 = !a ∧
      (rfpFredkin (a, true, false)).2.2 = a) ∧
    (∀ a : Bool,
      (rfpFredkin (a, false, true)).1 = a ∧
      (rfpFredkin (a, false, true)).2.1 = a) ∧
    (∀ a b : Bool, (rfpFredkin (a, false, b)).2.1 = (a && b)) ∧
    (∃ x y : Bool × Bool, x ≠ y ∧ rfpIrrevAnd x = rfpIrrevAnd y) ∧
    (∃ x y : Bool × Bool, x ≠ y ∧ rfpIrrevNand x = rfpIrrevNand y) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro ⟨c, a, b⟩
    cases c <;> cases a <;> cases b <;> rfl
  · intro ⟨c, a, b⟩
    cases c <;> cases a <;> cases b <;> rfl
  · intro ⟨c, a, b⟩
    cases c <;> cases a <;> cases b <;> rfl
  · intro a
    cases a <;> exact ⟨rfl, rfl⟩
  · intro a
    cases a <;> exact ⟨rfl, rfl⟩
  · intro a b
    cases a <;> cases b <;> rfl
  · exact ⟨(false, false), (false, true), by decide, rfl⟩
  · exact ⟨(false, false), (false, true), by decide, rfl⟩

/-! ## Section 2: Closed-Circulation 3-Water Carry Junction & Conservative Full Adder -/

/-- Boolean majority carry of three binary fluid inputs. -/
def rfpMaj3 (a b c : Bool) : Bool :=
  (a && b) || (a && c) || (b && c)

/-- 4-port conservative fluidic state. -/
structure RfpState4 where
  w0 : Bool
  w1 : Bool
  w2 : Bool
  w3 : Bool
  deriving DecidableEq

/-- Total fluid quanta across a 4-port junction. -/
def rfpPop4 (s : RfpState4) : ℕ :=
  rfpB2n s.w0 + rfpB2n s.w1 + rfpB2n s.w2 + rfpB2n s.w3

/-- Fredkin gate on 4 ports with control `w0` and targets `(w1, w3)`. -/
def rfpC4Gate1 (s : RfpState4) : RfpState4 :=
  let t := rfpFredkin (s.w0, s.w1, s.w3)
  ⟨t.1, t.2.1, s.w2, t.2.2⟩

/-- Fredkin gate on 4 ports with control `w2` and targets `(w3, w0)`. -/
def rfpC4Gate2 (s : RfpState4) : RfpState4 :=
  let t := rfpFredkin (s.w2, s.w3, s.w0)
  ⟨t.2.2, s.w1, t.1, t.2.1⟩

/-- Fredkin gate on 4 ports with control `w1` and targets `(w3, w2)`. -/
def rfpC4Gate3 (s : RfpState4) : RfpState4 :=
  let t := rfpFredkin (s.w1, s.w3, s.w2)
  ⟨s.w0, t.1, t.2.2, t.2.1⟩

/-- Closed-circulation 4-port 3-water carry junction built purely from three Fredkin switches:
    maps `(a, b, c, false)` to `(g0, g1, g2, carry)` with `carry = rfpMaj3 a b c`. -/
def rfpCarry4 (s : RfpState4) : RfpState4 :=
  rfpC4Gate3 (rfpC4Gate2 (rfpC4Gate1 s))

/-- Exact inverse of the 4-port 3-water carry junction (reversing the three Fredkin switches). -/
def rfpCarry4Inv (s : RfpState4) : RfpState4 :=
  rfpC4Gate1 (rfpC4Gate2 (rfpC4Gate3 s))

/-- 5-port conservative fluidic state for the minimal closed-circulation 3-water full adder. -/
structure RfpState5 where
  w0 : Bool
  w1 : Bool
  w2 : Bool
  w3 : Bool
  w4 : Bool
  deriving DecidableEq

/-- Total fluid quanta across a 5-port junction. -/
def rfpPop5 (s : RfpState5) : ℕ :=
  rfpB2n s.w0 + rfpB2n s.w1 + rfpB2n s.w2 + rfpB2n s.w3 + rfpB2n s.w4

/-- Stage 1 Fredkin switch on 5 ports: control `w0`, targets `(w1, w2)`. -/
def rfpFA5Gate1 (s : RfpState5) : RfpState5 :=
  let t := rfpFredkin (s.w0, s.w1, s.w2)
  ⟨t.1, t.2.1, t.2.2, s.w3, s.w4⟩

/-- Stage 2 Fredkin switch on 5 ports: control `w0`, targets `(w1, w3)`. -/
def rfpFA5Gate2 (s : RfpState5) : RfpState5 :=
  let t := rfpFredkin (s.w0, s.w1, s.w3)
  ⟨t.1, t.2.1, s.w2, t.2.2, s.w4⟩

/-- Stage 3 Fredkin switch on 5 ports: control `w2`, targets `(w1, w3)`. -/
def rfpFA5Gate3 (s : RfpState5) : RfpState5 :=
  let t := rfpFredkin (s.w2, s.w1, s.w3)
  ⟨s.w0, t.2.1, t.1, t.2.2, s.w4⟩

/-- Stage 4 Fredkin switch on 5 ports: control `w1`, targets `(w2, w4)`. -/
def rfpFA5Gate4 (s : RfpState5) : RfpState5 :=
  let t := rfpFredkin (s.w1, s.w2, s.w4)
  ⟨s.w0, t.1, t.2.1, s.w3, t.2.2⟩

/-- Stage 5 Fredkin switch on 5 ports: control `w4`, targets `(w1, w3)`. -/
def rfpFA5Gate5 (s : RfpState5) : RfpState5 :=
  let t := rfpFredkin (s.w4, s.w1, s.w3)
  ⟨s.w0, t.2.1, s.w2, t.2.2, t.1⟩

/-- Stage 6 Fredkin switch on 5 ports: control `w2`, targets `(w1, w4)`. -/
def rfpFA5Gate6 (s : RfpState5) : RfpState5 :=
  let t := rfpFredkin (s.w2, s.w1, s.w4)
  ⟨s.w0, t.2.1, t.1, s.w3, t.2.2⟩

/-- Closed-circulation 5-port 3-water fluidic full adder built purely from six Fredkin switches:
    maps `(a, b, false, true, c_in)` to `(g0, sum, carry, g2, g3)`. -/
def rfpAdder5 (s : RfpState5) : RfpState5 :=
  rfpFA5Gate6 (rfpFA5Gate5 (rfpFA5Gate4 (rfpFA5Gate3 (rfpFA5Gate2 (rfpFA5Gate1 s)))))

/-- Exact inverse of the 5-port 3-water fluidic full adder (reversing the six Fredkin switches). -/
def rfpAdder5Inv (s : RfpState5) : RfpState5 :=
  rfpFA5Gate1 (rfpFA5Gate2 (rfpFA5Gate3 (rfpFA5Gate4 (rfpFA5Gate5 (rfpFA5Gate6 s)))))

private theorem rfp_state4_pop1_unique (s : RfpState4)
    (hPop : rfpPop4 s = 1) (h0 : s.w0 = true) (h1 : s.w1 = false) :
    s = ⟨true, false, false, false⟩ := by
  rcases s with ⟨w0, w1, w2, w3⟩
  subst h0 h1
  cases w2 <;> cases w3
  · rfl
  · exact absurd hPop (by decide)
  · exact absurd hPop (by decide)
  · exact absurd hPop (by decide)

/-- Headline Theorem 2 (Closed-Circulation 3-Water Carry Junction & Minimal 5-Port Full Adder):
    1. The 3-Fredkin-gate 4-port carry junction `rfpCarry4` is strictly bijective on all 16 states,
       conserves fluid quanta identically, and outputs `w3 = rfpMaj3 a b c` when `anc = false`.
    2. By exact conservative pigeonhole counting, no 4-port popcount-preserving injection can
       simultaneously output both `sum = a XOR b XOR c` and `carry = rfpMaj3 a b c` on fixed
       output ports `(w0, w1)` with `anc = false`.
    3. The minimal 6-Fredkin-gate 5-port full adder `rfpAdder5` is strictly bijective on all 32
       states, conserves fluid quanta identically, and computes exact binary addition
       `w1 = a XOR b XOR c_in` and `w2 = rfpMaj3 a b c_in` on `(anc0, anc1) = (false, true)`. -/
theorem thm_rfp_three_water_carry_junction_conservation :
    (∀ s : RfpState4, rfpCarry4Inv (rfpCarry4 s) = s ∧ rfpCarry4 (rfpCarry4Inv s) = s) ∧
    (∀ s : RfpState4, rfpPop4 (rfpCarry4 s) = rfpPop4 s) ∧
    (∀ a b c : Bool, (rfpCarry4 ⟨a, b, c, false⟩).w3 = rfpMaj3 a b c) ∧
    (¬ ∃ f : RfpState4 → RfpState4,
      Function.Injective f ∧
      (∀ s : RfpState4, rfpPop4 (f s) = rfpPop4 s) ∧
      (∀ a b c : Bool,
        (f ⟨a, b, c, false⟩).w0 = xor (xor a b) c ∧
        (f ⟨a, b, c, false⟩).w1 = rfpMaj3 a b c)) ∧
    (∀ s : RfpState5, rfpAdder5Inv (rfpAdder5 s) = s ∧ rfpAdder5 (rfpAdder5Inv s) = s) ∧
    (∀ s : RfpState5, rfpPop5 (rfpAdder5 s) = rfpPop5 s) ∧
    (∀ a b c : Bool,
      (rfpAdder5 ⟨a, b, false, true, c⟩).w1 = xor (xor a b) c ∧
      (rfpAdder5 ⟨a, b, false, true, c⟩).w2 = rfpMaj3 a b c) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro ⟨a, b, c, d⟩
    cases a <;> cases b <;> cases c <;> cases d <;> exact ⟨rfl, rfl⟩
  · intro ⟨a, b, c, d⟩
    cases a <;> cases b <;> cases c <;> cases d <;> rfl
  · intro a b c
    cases a <;> cases b <;> cases c <;> rfl
  · rintro ⟨f, hInj, hPop, hArith⟩
    let s1 : RfpState4 := ⟨true, false, false, false⟩
    let s2 : RfpState4 := ⟨false, true, false, false⟩
    have h1 := rfp_state4_pop1_unique (f s1)
      (by rw [hPop s1]; rfl) (hArith true false false).1 (hArith true false false).2
    have h2 := rfp_state4_pop1_unique (f s2)
      (by rw [hPop s2]; rfl) (hArith false true false).1 (hArith false true false).2
    have hEq : (⟨true, false, false, false⟩ : RfpState4) = ⟨false, true, false, false⟩ :=
      hInj (h1.trans h2.symm)
    exact (by decide : (⟨true, false, false, false⟩ : RfpState4) ≠ ⟨false, true, false, false⟩) hEq
  · intro ⟨a, b, c, d, e⟩
    cases a <;> cases b <;> cases c <;> cases d <;> cases e <;> exact ⟨rfl, rfl⟩
  · intro ⟨a, b, c, d, e⟩
    cases a <;> cases b <;> cases c <;> cases d <;> cases e <;> rfl
  · intro a b c
    cases a <;> cases b <;> cases c <;> exact ⟨rfl, rfl⟩

/-! ## Section 3: Native 24-Port `D_4` Ternary Pulse Dock & Controlled Fredkin Router -/

/-- All 24 `D_4` roots ordered in 12 antipodal line pairs `(2k, 2k + 1)` directly from
    `Vibe.Base.D4.posRoot`. -/
def rfpRoot24 (r : Fin 24) (μ : Fin 4) : ℤ :=
  if r.val % 2 = 0 then Vibe.Base.D4.posRoot ⟨r.val / 2, by have := r.isLt; omega⟩ μ
  else -Vibe.Base.D4.posRoot ⟨r.val / 2, by have := r.isLt; omega⟩ μ

/-- Map a block index `b : Fin 4` (one of four disjoint 6-port control-target blocks) and local slot
    `r : Fin 6` (three antipodal root lines) into `Fin 24`. -/
def rfpBlockPair (b : Fin 4) (r : Fin 6) : Fin 24 :=
  ⟨6 * b.val + r.val, by have := b.isLt; have := r.isLt; omega⟩

/-- Controlled 6-port involutive permutation on three antipodal lines:
    - Line 0 `(0, 1)` swaps iff `cAct = true` (nonzero target-subblock charge),
    - Lines 1 and 2 `(2, 3)` and `(4, 5)` swap straight (`cMode = 1`, positive control charge),
      cross-reflect antipodally (`cMode = 2`, negative control charge), or pass (`cMode = 0`). -/
def rfpBlockPerm (cAct : Bool) (cMode : Fin 3) (r : Fin 6) : Fin 6 :=
  match r.val with
  | 0 => if cAct then ⟨1, by decide⟩ else ⟨0, by decide⟩
  | 1 => if cAct then ⟨0, by decide⟩ else ⟨1, by decide⟩
  | 2 => match cMode.val with | 1 => ⟨4, by decide⟩ | 2 => ⟨5, by decide⟩ | _ => ⟨2, by decide⟩
  | 3 => match cMode.val with | 1 => ⟨5, by decide⟩ | 2 => ⟨4, by decide⟩ | _ => ⟨3, by decide⟩
  | 4 => match cMode.val with | 1 => ⟨2, by decide⟩ | 2 => ⟨3, by decide⟩ | _ => ⟨4, by decide⟩
  | _ => match cMode.val with | 1 => ⟨3, by decide⟩ | 2 => ⟨2, by decide⟩ | _ => ⟨5, by decide⟩

/-- Control-line net charge on 6-port block `b`. -/
def rfpBlockCtrlSum (s : Fin 24 → ℤ) (b : Fin 4) : ℤ :=
  s (rfpBlockPair b ⟨0, by decide⟩) + s (rfpBlockPair b ⟨1, by decide⟩)

/-- Target-lines net charge on 6-port block `b`. -/
def rfpBlockTargSum (s : Fin 24 → ℤ) (b : Fin 4) : ℤ :=
  s (rfpBlockPair b ⟨2, by decide⟩) + s (rfpBlockPair b ⟨3, by decide⟩) +
  s (rfpBlockPair b ⟨4, by decide⟩) + s (rfpBlockPair b ⟨5, by decide⟩)

/-- Boolean indicator that the target lines of block `b` carry nonzero charge. -/
def rfpBlockAct (s : Fin 24 → ℤ) (b : Fin 4) : Bool :=
  decide (rfpBlockTargSum s b ≠ 0)

/-- Signed control mode `0` (neutral), `1` (positive), or `2` (negative) on block `b`. -/
def rfpBlockMode (s : Fin 24 → ℤ) (b : Fin 4) : Fin 3 :=
  if 0 < rfpBlockCtrlSum s b then ⟨1, by decide⟩
  else if rfpBlockCtrlSum s b < 0 then ⟨2, by decide⟩
  else ⟨0, by decide⟩

/-- State-dependent involutive port index map on `Fin 24`. -/
def rfpDockIdx (s : Fin 24 → ℤ) (i : Fin 24) : Fin 24 :=
  let b : Fin 4 := ⟨i.val / 6, by have := i.isLt; omega⟩
  let r : Fin 6 := ⟨i.val % 6, by omega⟩
  rfpBlockPair b (rfpBlockPerm (rfpBlockAct s b) (rfpBlockMode s b) r)

/-- State-dependent 24-port conservative ternary Fredkin pulse router across four disjoint
    6-port control-target blocks. -/
def rfpDockRouter (s : Fin 24 → ℤ) : Fin 24 → ℤ :=
  fun i => s (rfpDockIdx s i)

private theorem rfpBlockPerm_invol (cAct : Bool) (cMode : Fin 3) (r : Fin 6) :
    rfpBlockPerm cAct cMode (rfpBlockPerm cAct cMode r) = r := by
  cases cAct <;> fin_cases cMode <;> fin_cases r <;> rfl

private theorem rfpDockIdx_block (s : Fin 24 → ℤ) (b : Fin 4) (r : Fin 6) :
    rfpDockIdx s (rfpBlockPair b r) =
      rfpBlockPair b (rfpBlockPerm (rfpBlockAct s b) (rfpBlockMode s b) r) := by
  have hbEq :
      (⟨(rfpBlockPair b r).val / 6, by have := (rfpBlockPair b r).isLt; omega⟩ : Fin 4) = b := by
    apply Fin.ext
    dsimp only [rfpBlockPair]
    have := r.isLt
    omega
  have hrEq : (⟨(rfpBlockPair b r).val % 6, by omega⟩ : Fin 6) = r := by
    apply Fin.ext
    dsimp only [rfpBlockPair]
    have := r.isLt
    omega
  unfold rfpDockIdx
  dsimp only
  rw [hbEq, hrEq]

private theorem rfpDockIdx_invol (s : Fin 24 → ℤ) (i : Fin 24) :
    rfpDockIdx s (rfpDockIdx s i) = i := by
  let b : Fin 4 := ⟨i.val / 6, by have := i.isLt; omega⟩
  let r : Fin 6 := ⟨i.val % 6, by omega⟩
  have hi : i = rfpBlockPair b r := by
    apply Fin.ext
    dsimp only [rfpBlockPair, b, r]
    omega
  rw [hi, rfpDockIdx_block, rfpDockIdx_block, rfpBlockPerm_invol]

/-- State-dependent port equivalence `Fin 24 ≃ Fin 24` induced by `rfpDockIdx`. -/
def rfpDockEquiv (s : Fin 24 → ℤ) : Fin 24 ≃ Fin 24 where
  toFun := rfpDockIdx s
  invFun := rfpDockIdx s
  left_inv := rfpDockIdx_invol s
  right_inv := rfpDockIdx_invol s

private theorem rfpBlockCtrlSum_router (s : Fin 24 → ℤ) (b : Fin 4) :
    rfpBlockCtrlSum (rfpDockRouter s) b = rfpBlockCtrlSum s b := by
  unfold rfpBlockCtrlSum rfpDockRouter
  rw [rfpDockIdx_block, rfpDockIdx_block]
  cases rfpBlockAct s b
  · change s (rfpBlockPair b 0) + s (rfpBlockPair b 1) =
      s (rfpBlockPair b 0) + s (rfpBlockPair b 1)
    rfl
  · change s (rfpBlockPair b 1) + s (rfpBlockPair b 0) =
      s (rfpBlockPair b 0) + s (rfpBlockPair b 1)
    ring

private theorem rfpBlockTargSum_router (s : Fin 24 → ℤ) (b : Fin 4) :
    rfpBlockTargSum (rfpDockRouter s) b = rfpBlockTargSum s b := by
  unfold rfpBlockTargSum rfpDockRouter
  rw [rfpDockIdx_block, rfpDockIdx_block, rfpDockIdx_block, rfpDockIdx_block]
  generalize rfpBlockMode s b = m
  fin_cases m
  · change s (rfpBlockPair b 2) + s (rfpBlockPair b 3) + s (rfpBlockPair b 4) + s (rfpBlockPair b 5) =
      s (rfpBlockPair b 2) + s (rfpBlockPair b 3) + s (rfpBlockPair b 4) + s (rfpBlockPair b 5)
    rfl
  · change s (rfpBlockPair b 4) + s (rfpBlockPair b 5) + s (rfpBlockPair b 2) + s (rfpBlockPair b 3) =
      s (rfpBlockPair b 2) + s (rfpBlockPair b 3) + s (rfpBlockPair b 4) + s (rfpBlockPair b 5)
    ring
  · change s (rfpBlockPair b 5) + s (rfpBlockPair b 4) + s (rfpBlockPair b 3) + s (rfpBlockPair b 2) =
      s (rfpBlockPair b 2) + s (rfpBlockPair b 3) + s (rfpBlockPair b 4) + s (rfpBlockPair b 5)
    ring

private theorem rfpDockIdx_router (s : Fin 24 → ℤ) (i : Fin 24) :
    rfpDockIdx (rfpDockRouter s) i = rfpDockIdx s i := by
  unfold rfpDockIdx rfpBlockAct rfpBlockMode
  simp only [rfpBlockCtrlSum_router, rfpBlockTargSum_router]

/-- Concrete ternary 24-port witness activating block 0 Fredkin exchange. -/
def rfpWitnessDock : Fin 24 → ℤ :=
  fun i => if i.val = 0 ∨ i.val = 2 then 1 else 0

/-- Headline Theorem 3 (24-Port `D_4` Ternary Pulse Router Involution & Conservation):
    1. `rfpRoot24` realizes all 24 `D_4` roots with squared norm `2` in 12 exact antipodal line
       pairs `(2k, 2k + 1)`.
    2. `rfpDockRouter` is a strict involution (`rfpDockRouter (rfpDockRouter s) = s`) on all
       `s : Fin 24 → ℤ` and preserves the ternary tone alphabet `{-1, 0, +1}`.
    3. `rfpDockRouter` conserves exact charge `∑ s_i`, exact pulse activity `∑ |s_i|`, exact `L^2`
       norm `∑ s_i^2`, and exact active-port count `Vibe.Base.Fin24.countPred24`.
    4. `rfpDockRouter` is nontrivial and state-dependent on `{-1, 0, +1}^24` (`rfpDockRouter s ≠ s`). -/
theorem thm_rfp_d4_24port_pulse_router_involution_and_charge :
    (∀ r : Fin 24, (∑ μ : Fin 4, rfpRoot24 r μ ^ 2) = 2) ∧
    (∀ (k : Fin 12) (μ : Fin 4),
      rfpRoot24 ⟨2 * k.val + 1, by have := k.isLt; omega⟩ μ =
        -rfpRoot24 ⟨2 * k.val, by have := k.isLt; omega⟩ μ) ∧
    (∀ s : Fin 24 → ℤ, rfpDockRouter (rfpDockRouter s) = s) ∧
    (∀ s : Fin 24 → ℤ,
      (∀ i : Fin 24, s i = -1 ∨ s i = 0 ∨ s i = 1) →
      (∀ i : Fin 24, rfpDockRouter s i = -1 ∨ rfpDockRouter s i = 0 ∨ rfpDockRouter s i = 1)) ∧
    (∀ s : Fin 24 → ℤ, (∑ i : Fin 24, rfpDockRouter s i) = ∑ i : Fin 24, s i) ∧
    (∀ s : Fin 24 → ℤ,
      (∑ i : Fin 24, (rfpDockRouter s i).natAbs) = ∑ i : Fin 24, (s i).natAbs) ∧
    (∀ s : Fin 24 → ℤ, (∑ i : Fin 24, rfpDockRouter s i ^ 2) = ∑ i : Fin 24, s i ^ 2) ∧
    (∀ s : Fin 24 → ℤ,
      Vibe.Base.Fin24.countPred24 (fun i => decide (rfpDockRouter s i ≠ 0)) =
        Vibe.Base.Fin24.countPred24 (fun i => decide (s i ≠ 0))) ∧
    (∃ s : Fin 24 → ℤ,
      (∀ i : Fin 24, s i = -1 ∨ s i = 0 ∨ s i = 1) ∧ rfpDockRouter s ≠ s) := by
  refine ⟨?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_, ?_⟩
  · intro r
    unfold rfpRoot24
    by_cases hEven : r.val % 2 = 0
    · have hSum :
          (∑ μ : Fin 4,
            (if r.val % 2 = 0 then Vibe.Base.D4.posRoot ⟨r.val / 2, by have := r.isLt; omega⟩ μ
             else -Vibe.Base.D4.posRoot ⟨r.val / 2, by have := r.isLt; omega⟩ μ) ^ 2) =
          ∑ μ : Fin 4, Vibe.Base.D4.posRoot ⟨r.val / 2, by have := r.isLt; omega⟩ μ ^ 2 := by
        refine Finset.sum_congr rfl fun μ _ => ?_
        simp only [hEven, ↓reduceIte]
      rw [hSum]
      exact Vibe.Base.D4.posRoot_normSq ⟨r.val / 2, by have := r.isLt; omega⟩
    · have hSum :
          (∑ μ : Fin 4,
            (if r.val % 2 = 0 then Vibe.Base.D4.posRoot ⟨r.val / 2, by have := r.isLt; omega⟩ μ
             else -Vibe.Base.D4.posRoot ⟨r.val / 2, by have := r.isLt; omega⟩ μ) ^ 2) =
          ∑ μ : Fin 4, Vibe.Base.D4.posRoot ⟨r.val / 2, by have := r.isLt; omega⟩ μ ^ 2 := by
        refine Finset.sum_congr rfl fun μ _ => ?_
        simp only [hEven, ↓reduceIte, neg_sq]
      rw [hSum]
      exact Vibe.Base.D4.posRoot_normSq ⟨r.val / 2, by have := r.isLt; omega⟩
  · intro k μ
    unfold rfpRoot24
    dsimp only
    have hOdd : (2 * k.val + 1) % 2 ≠ 0 := by omega
    have hEven : (2 * k.val) % 2 = 0 := by omega
    have hDiv1 : (⟨(2 * k.val + 1) / 2, by have := k.isLt; omega⟩ : Fin 12) = k := by
      apply Fin.ext; dsimp only; omega
    have hDiv2 : (⟨(2 * k.val) / 2, by have := k.isLt; omega⟩ : Fin 12) = k := by
      apply Fin.ext; dsimp only; omega
    simp only [hOdd, hEven, ↓reduceIte, hDiv1, hDiv2]
  · intro s
    funext i
    change rfpDockRouter s (rfpDockIdx (rfpDockRouter s) i) = s i
    rw [rfpDockIdx_router]
    change s (rfpDockIdx s (rfpDockIdx s i)) = s i
    rw [rfpDockIdx_invol]
  · intro s hTern i
    exact hTern (rfpDockIdx s i)
  · intro s
    exact Equiv.sum_comp (rfpDockEquiv s) s
  · intro s
    exact Equiv.sum_comp (rfpDockEquiv s) (fun i => (s i).natAbs)
  · intro s
    exact Equiv.sum_comp (rfpDockEquiv s) (fun i => s i ^ 2)
  · intro s
    exact Vibe.Base.Fin24.countPred24_comp_equiv (rfpDockEquiv s) (fun i => decide (s i ≠ 0))
  · refine ⟨rfpWitnessDock, ?_, ?_⟩
    · intro i
      unfold rfpWitnessDock
      by_cases h : i.val = 0 ∨ i.val = 2
      · simp only [h, ↓reduceIte, or_true]
      · simp only [h, ↓reduceIte, true_or, or_true]
    · intro hEq
      have h4 := congrFun hEq ⟨4, by decide⟩
      have hVal : rfpDockRouter rfpWitnessDock ⟨4, by decide⟩ = 1 := by decide
      have hZero : rfpWitnessDock ⟨4, by decide⟩ = 0 := by decide
      rw [hVal, hZero] at h4
      exact (by decide : (1 : ℤ) ≠ 0) h4

/-! ## Section 4: Binary Reflected Gray Code & Cyclic Hamiltonian Ring Reversibility -/

/-- General `n`-bit binary reflected Gray encoder on bit vectors `Fin n → Bool` (LSB at `0`). -/
def rfpGrayVecEnc {n : ℕ} (b : Fin n → Bool) (i : Fin n) : Bool :=
  if h : i.val + 1 < n then xor (b i) (b ⟨i.val + 1, h⟩) else b i

/-- Structurally recursive suffix-XOR helper for decoding `n`-bit Gray vectors from MSB down. -/
def rfpGrayVecDecAux {n : ℕ} (g : Fin n → Bool) : ℕ → ℕ → Bool
  | 0, idx => if h : idx < n then g ⟨idx, h⟩ else false
  | fuel + 1, idx =>
    if h : idx < n then xor (g ⟨idx, h⟩) (rfpGrayVecDecAux g fuel (idx + 1)) else false

/-- Exact `n`-bit inverse Gray decoder on `Fin n → Bool`. -/
def rfpGrayVecDec {n : ℕ} (g : Fin n → Bool) (i : Fin n) : Bool :=
  rfpGrayVecDecAux g (n - 1 - i.val) i.val

/-- Ripple carry-in at bit position `k` when incrementing an `n`-bit binary vector `b` by `1`. -/
def rfpCarryIn {n : ℕ} (b : Fin n → Bool) : ℕ → Bool
  | 0 => true
  | k + 1 => if h : k < n then b ⟨k, h⟩ && rfpCarryIn b k else false

/-- Exact cyclic `n`-bit binary increment (`mod 2^n`) on `Fin n → Bool`. -/
def rfpBinInc {n : ℕ} (b : Fin n → Bool) (i : Fin n) : Bool :=
  xor (b i) (rfpCarryIn b i.val)

/-- Structurally recursive `w`-bit bitwise XOR on `ℕ` (zero well-founded reduction overhead). -/
def rfpBitXor : ℕ → ℕ → ℕ → ℕ
  | 0, _, _ => 0
  | w + 1, a, b =>
    let bit := if a % 2 == b % 2 then 0 else 1
    bit + 2 * rfpBitXor w (a / 2) (b / 2)

/-- Structurally recursive `w`-bit population count on `ℕ`. -/
def rfpPopBits : ℕ → ℕ → ℕ
  | 0, _ => 0
  | w + 1, x => x % 2 + rfpPopBits w (x / 2)

/-- Exact `w`-bit Hamming distance on `ℕ`. -/
def rfpHammingDist (w a b : ℕ) : ℕ :=
  rfpPopBits w (rfpBitXor w a b)

/-- Concrete `w`-bit binary reflected Gray encoder `k ↦ k ⊕ (k / 2)`. -/
def rfpGrayEncNat (w k : ℕ) : ℕ :=
  rfpBitXor w k (k / 2)

/-- Concrete `w`-bit inverse Gray decoder (exact for all `w ≤ 8`, including `Fin 16` and `Fin 64`). -/
def rfpGrayDecNat (w g : ℕ) : ℕ :=
  let g1 := rfpBitXor w g (g / 2)
  let g2 := rfpBitXor w g1 (g1 / 4)
  rfpBitXor w g2 (g2 / 16)

private theorem rfp_xor_cancel_right (x y : Bool) : xor (xor x y) y = x := by
  cases x <;> cases y <;> rfl

private theorem rfp_grayVecDecAux_zero {n : ℕ} (g : Fin n → Bool) (idx : ℕ) (h : idx < n) :
    rfpGrayVecDecAux g 0 idx = g ⟨idx, h⟩ := by
  simp only [rfpGrayVecDecAux, h, ↓reduceDIte]

private theorem rfp_grayVecDecAux_succ {n : ℕ} (g : Fin n → Bool) (fuel idx : ℕ) (h : idx < n) :
    rfpGrayVecDecAux g (fuel + 1) idx = xor (g ⟨idx, h⟩) (rfpGrayVecDecAux g fuel (idx + 1)) := by
  simp only [rfpGrayVecDecAux, h, ↓reduceDIte]

private theorem rfp_grayVecDecAux_enc {n : ℕ} (b : Fin n → Bool) :
    ∀ (fuel idx : ℕ) (h : idx + fuel + 1 = n),
      rfpGrayVecDecAux (rfpGrayVecEnc b) fuel idx = b ⟨idx, by omega⟩ := by
  intro fuel
  induction fuel with
  | zero =>
    intro idx h
    have hLt : idx < n := by omega
    have hNotNext : ¬ idx + 1 < n := by omega
    rw [rfp_grayVecDecAux_zero _ idx hLt]
    unfold rfpGrayVecEnc
    dsimp only
    simp only [hNotNext, ↓reduceDIte]
  | succ f ih =>
    intro idx h
    have hLt : idx < n := by omega
    have hNext : idx + 1 < n := by omega
    rw [rfp_grayVecDecAux_succ _ f idx hLt, ih (idx + 1) (by omega)]
    unfold rfpGrayVecEnc
    dsimp only
    simp only [hNext, ↓reduceDIte]
    exact rfp_xor_cancel_right _ _

private theorem rfp_grayVecDec_enc {n : ℕ} (b : Fin n → Bool) :
    rfpGrayVecDec (rfpGrayVecEnc b) = b := by
  funext i
  unfold rfpGrayVecDec
  have hSum : i.val + (n - 1 - i.val) + 1 = n := by have := i.isLt; omega
  exact rfp_grayVecDecAux_enc b (n - 1 - i.val) i.val hSum

private theorem rfp_grayVecEnc_dec {n : ℕ} (g : Fin n → Bool) :
    rfpGrayVecEnc (rfpGrayVecDec g) = g := by
  funext i
  by_cases hNext : i.val + 1 < n
  · have hFuel : n - 1 - i.val = (n - 1 - (i.val + 1)) + 1 := by omega
    unfold rfpGrayVecEnc
    simp only [hNext, ↓reduceDIte]
    unfold rfpGrayVecDec
    dsimp only
    rw [hFuel, rfp_grayVecDecAux_succ g _ i.val i.isLt]
    exact rfp_xor_cancel_right _ _
  · have hFuel : n - 1 - i.val = 0 := by have := i.isLt; omega
    unfold rfpGrayVecEnc
    simp only [hNext, ↓reduceDIte]
    unfold rfpGrayVecDec
    rw [hFuel, rfp_grayVecDecAux_zero g i.val i.isLt]

private theorem rfp_carryIn_false_mono {n : ℕ} (b : Fin n → Bool) :
    ∀ {k j : ℕ}, k ≤ j → rfpCarryIn b k = false → rfpCarryIn b j = false := by
  intro k j hkj hk
  induction j with
  | zero =>
    have hk0 : k = 0 := by omega
    subst hk0
    exact hk
  | succ m ih =>
    by_cases hEq : k = m + 1
    · subst hEq; exact hk
    · have hle : k ≤ m := by omega
      have hm := ih hle
      unfold rfpCarryIn
      by_cases hlt : m < n
      · simp only [hlt, ↓reduceDIte, hm, Bool.and_false]
      · simp only [hlt, ↓reduceDIte]

private theorem rfp_carryIn_true_below {n : ℕ} (b : Fin n → Bool) :
    ∀ {k j : ℕ}, j < k → (hjn : j < n) →
      rfpCarryIn b k = true → b ⟨j, hjn⟩ = true ∧ rfpCarryIn b j = true := by
  intro k
  induction k with
  | zero => intro j hjk; omega
  | succ m ih =>
    intro j hjk hjn hCm
    unfold rfpCarryIn at hCm
    by_cases hmn : m < n
    · simp only [hmn, ↓reduceDIte, Bool.and_eq_true] at hCm
      by_cases hjm : j = m
      · subst hjm; exact hCm
      · exact ih (by omega) hjn hCm.2
    · simp only [hmn, ↓reduceDIte] at hCm
      exact Bool.noConfusion hCm

private theorem rfp_exists_first_zero {n : ℕ} (b : Fin n → Bool) :
    ∀ (k : ℕ) (hle : k ≤ n), rfpCarryIn b k = false →
      ∃ (m : ℕ) (hmk : m < k), rfpCarryIn b m = true ∧
        b ⟨m, Nat.lt_of_lt_of_le hmk hle⟩ = false := by
  intro k
  induction k with
  | zero =>
    intro _ h0
    exact Bool.noConfusion h0
  | succ m ih =>
    intro hle hCm
    have hmn : m < n := by omega
    unfold rfpCarryIn at hCm
    simp only [hmn, ↓reduceDIte] at hCm
    cases hPrev : rfpCarryIn b m with
    | false =>
      obtain ⟨r, hrm, hCr, hBr⟩ := ih (by omega) hPrev
      exact ⟨r, by omega, hCr, hBr⟩
    | true =>
      rw [hPrev, Bool.and_true] at hCm
      exact ⟨m, by omega, hPrev, hCm⟩

private theorem rfp_gray_step_eq_of_same_carry {n : ℕ} (b : Fin n → Bool) (j : Fin n)
    (hNext : j.val + 1 < n) (hSame : rfpCarryIn b j.val = rfpCarryIn b (j.val + 1)) :
    rfpGrayVecEnc (rfpBinInc b) j = rfpGrayVecEnc b j := by
  unfold rfpGrayVecEnc rfpBinInc
  simp only [hNext, ↓reduceDIte]
  rw [← hSame]
  generalize b j = x
  generalize b ⟨j.val + 1, hNext⟩ = y
  generalize rfpCarryIn b j.val = c
  cases x <;> cases y <;> cases c <;> rfl

private theorem rfp_gray_step_ne_of_diff_carry {n : ℕ} (b : Fin n → Bool) (j : Fin n)
    (hNext : j.val + 1 < n)
    (h1 : rfpCarryIn b j.val = true) (h2 : rfpCarryIn b (j.val + 1) = false) :
    rfpGrayVecEnc (rfpBinInc b) j ≠ rfpGrayVecEnc b j := by
  unfold rfpGrayVecEnc rfpBinInc
  simp only [hNext, ↓reduceDIte, h1, h2]
  generalize b j = x
  generalize b ⟨j.val + 1, hNext⟩ = y
  cases x <;> cases y <;> decide

private theorem rfp_gray_inc_single_bit {n : ℕ} (hn : 0 < n) (b : Fin n → Bool) :
    ∃ p : Fin n,
      rfpGrayVecEnc (rfpBinInc b) p ≠ rfpGrayVecEnc b p ∧
      ∀ j : Fin n, j ≠ p → rfpGrayVecEnc (rfpBinInc b) j = rfpGrayVecEnc b j := by
  cases hTop : rfpCarryIn b n with
  | true =>
    let p : Fin n := ⟨n - 1, by omega⟩
    refine ⟨p, ?_, ?_⟩
    · have hCp : rfpCarryIn b p.val = true :=
        (rfp_carryIn_true_below b (by dsimp [p]; omega) p.isLt hTop).2
      have hNotNext : ¬ p.val + 1 < n := by dsimp [p]; omega
      unfold rfpGrayVecEnc rfpBinInc
      simp only [hNotNext, ↓reduceDIte, hCp]
      generalize b p = x
      cases x <;> decide
    · intro j hj
      have hNext : j.val + 1 < n := by
        have hjl := j.isLt
        have hNe : j.val ≠ n - 1 := fun h => hj (Fin.ext h)
        omega
      have h1 : rfpCarryIn b j.val = true :=
        (rfp_carryIn_true_below b j.isLt j.isLt hTop).2
      have h2 : rfpCarryIn b (j.val + 1) = true :=
        (rfp_carryIn_true_below b hNext hNext hTop).2
      exact rfp_gray_step_eq_of_same_carry b j hNext (h1.trans h2.symm)
  | false =>
    obtain ⟨m, hmn, hCm, hBm⟩ := rfp_exists_first_zero b n (le_refl n) hTop
    let p : Fin n := ⟨m, hmn⟩
    have hCp : rfpCarryIn b p.val = true := hCm
    have hCm1 : rfpCarryIn b (m + 1) = false := by
      unfold rfpCarryIn
      simp only [hmn, ↓reduceDIte, hBm, Bool.false_and]
    have hCp1 : rfpCarryIn b (p.val + 1) = false := hCm1
    refine ⟨p, ?_, ?_⟩
    · by_cases hNext : p.val + 1 < n
      · exact rfp_gray_step_ne_of_diff_carry b p hNext hCp hCp1
      · unfold rfpGrayVecEnc rfpBinInc
        simp only [hNext, ↓reduceDIte, hCp]
        generalize b p = x
        cases x <;> decide
    · intro j hj
      by_cases hLt : j.val < m
      · have hNext : j.val + 1 < n := by omega
        have h1 := (rfp_carryIn_true_below b hLt j.isLt hCm).2
        have h2 : rfpCarryIn b (j.val + 1) = true := by
          by_cases hEq : j.val + 1 = m
          · rw [hEq]; exact hCm
          · exact (rfp_carryIn_true_below b (by omega) hNext hCm).2
        exact rfp_gray_step_eq_of_same_carry b j hNext (h1.trans h2.symm)
      · have hGt : m + 1 ≤ j.val := by
          have hNe : j.val ≠ m := fun h => hj (Fin.ext h)
          omega
        have h1 : rfpCarryIn b j.val = false := rfp_carryIn_false_mono b hGt hCm1
        by_cases hNext : j.val + 1 < n
        · have h2 : rfpCarryIn b (j.val + 1) = false :=
            rfp_carryIn_false_mono b (by omega) hCm1
          exact rfp_gray_step_eq_of_same_carry b j hNext (h1.trans h2.symm)
        · unfold rfpGrayVecEnc rfpBinInc
          simp only [hNext, ↓reduceDIte, h1]
          generalize b j = x
          cases x <;> rfl

/-- Headline Theorem 4 (Binary Reflected Gray Code Bijection & Cyclic Unit-Hamming Ring):
    1. For every width `n : ℕ`, `rfpGrayVecEnc` and `rfpGrayVecDec` are two-sided inverses on
       `Fin n → Bool`.
    2. For every width `n ≥ 1` and every state `b : Fin n → Bool`, cyclic binary increment flips
       strictly one bit of `rfpGrayVecEnc b` (exact unit-Hamming step).
    3. Exhaustively on the concrete 4-bit (`Fin 16`) and 6-bit (`Fin 64`) cyclic Hamiltonian rings,
       `rfpGrayEncNat` and `rfpGrayDecNat` are exact inverses with unit Hamming distance `1` at
       every wrap-around transition. -/
theorem thm_rfp_gray_code_hamiltonian_reversibility :
    (∀ (n : ℕ) (b : Fin n → Bool), rfpGrayVecDec (rfpGrayVecEnc b) = b) ∧
    (∀ (n : ℕ) (g : Fin n → Bool), rfpGrayVecEnc (rfpGrayVecDec g) = g) ∧
    (∀ (n : ℕ), 0 < n → ∀ b : Fin n → Bool,
      ∃ p : Fin n,
        rfpGrayVecEnc (rfpBinInc b) p ≠ rfpGrayVecEnc b p ∧
        ∀ j : Fin n, j ≠ p → rfpGrayVecEnc (rfpBinInc b) j = rfpGrayVecEnc b j) ∧
    (∀ k : Fin 16,
      rfpGrayDecNat 4 (rfpGrayEncNat 4 k.val) = k.val ∧
      rfpGrayEncNat 4 (rfpGrayDecNat 4 k.val) = k.val ∧
      rfpHammingDist 4 (rfpGrayEncNat 4 k.val) (rfpGrayEncNat 4 ((k.val + 1) % 16)) = 1) ∧
    (∀ k : Fin 64,
      rfpGrayDecNat 6 (rfpGrayEncNat 6 k.val) = k.val ∧
      rfpGrayEncNat 6 (rfpGrayDecNat 6 k.val) = k.val ∧
      rfpHammingDist 6 (rfpGrayEncNat 6 k.val) (rfpGrayEncNat 6 ((k.val + 1) % 64)) = 1) := by
  refine ⟨fun _ b => rfp_grayVecDec_enc b, fun _ g => rfp_grayVecEnc_dec g,
    fun _ hn b => rfp_gray_inc_single_bit hn b, ?_, ?_⟩
  · decide
  · decide

/-! ## Section 5: Landauer Zero Dissipation on Bijections vs Exact `ln 2` Erasure Bound -/

/-- Fine-grained Shannon entropy `-∑_i p_i ln(p_i)` in nats over `Fin N`. -/
noncomputable def rfpShannonEntropy {N : ℕ} (p : Fin N → ℝ) : ℝ :=
  ∑ i : Fin N, if 0 < p i then -(p i * Real.log (p i)) else 0

/-- Uniform probability distribution `1 / N` over `Fin N`. -/
noncomputable def rfpUniform (N : ℕ) : Fin N → ℝ :=
  fun _ => (1 : ℝ) / (N : ℝ)

/-- Exact pushforward probability distribution of the uniform distribution on `Fin (M + M)` under
    the 2-to-1 modular state collapse `x ↦ x mod M : Fin (M + M) → Fin M`. -/
noncomputable def rfpPushforward2to1 (M : ℕ) (hM : 0 < M) : Fin M → ℝ :=
  fun y =>
    ∑ x : Fin (M + M),
      if (⟨x.val % M, Nat.mod_lt x.val hM⟩ : Fin M) = y then
        (1 : ℝ) / ((M + M : ℕ) : ℝ)
      else 0

private theorem rfp_shannonEntropy_uniform {N : ℕ} (hN : 0 < N) :
    rfpShannonEntropy (rfpUniform N) = Real.log (N : ℝ) := by
  have hNPos : (0 : ℝ) < (N : ℝ) := Nat.cast_pos.mpr hN
  have hNNe : (N : ℝ) ≠ 0 := ne_of_gt hNPos
  have hInvPos : (0 : ℝ) < (1 : ℝ) / (N : ℝ) := div_pos (by norm_num) hNPos
  unfold rfpShannonEntropy rfpUniform
  have hEach : ∀ _i : Fin N,
      (if 0 < (1 : ℝ) / (N : ℝ) then -((1 : ℝ) / (N : ℝ) * Real.log (1 / (N : ℝ))) else 0) =
        Real.log (N : ℝ) / (N : ℝ) := by
    intro _i
    simp only [hInvPos, ↓reduceIte, Real.log_div (by norm_num : (1 : ℝ) ≠ 0) hNNe, Real.log_one]
    ring
  rw [Finset.sum_congr rfl fun i _ => hEach i, Finset.sum_const, Finset.card_univ,
    Fintype.card_fin, nsmul_eq_mul]
  field_simp [hNNe]

private theorem rfp_pushforward2to1_eq_uniform {M : ℕ} (hM : 0 < M) :
    rfpPushforward2to1 M hM = rfpUniform M := by
  funext y
  unfold rfpPushforward2to1 rfpUniform
  rw [Fin.sum_univ_add (a := M) (b := M)]
  have hLeft :
      (∑ k : Fin M,
        if (⟨(Fin.castAdd M k).val % M, Nat.mod_lt (Fin.castAdd M k).val hM⟩ : Fin M) = y then
          (1 : ℝ) / ((M + M : ℕ) : ℝ)
        else 0) = (1 : ℝ) / ((M + M : ℕ) : ℝ) := by
    rw [Finset.sum_eq_single y]
    · have hMod : (⟨(Fin.castAdd M y).val % M, Nat.mod_lt (Fin.castAdd M y).val hM⟩ : Fin M) = y := by
        apply Fin.ext
        simp only [Fin.val_castAdd, Nat.mod_eq_of_lt y.isLt]
      simp only [hMod, ↓reduceIte]
    · intro k _ hky
      have hMod : (⟨(Fin.castAdd M k).val % M, Nat.mod_lt (Fin.castAdd M k).val hM⟩ : Fin M) = k := by
        apply Fin.ext
        simp only [Fin.val_castAdd, Nat.mod_eq_of_lt k.isLt]
      simp only [hMod, hky, ↓reduceIte]
    · intro h
      exact absurd (Finset.mem_univ y) h
  have hRight :
      (∑ k : Fin M,
        if (⟨(Fin.natAdd M k).val % M, Nat.mod_lt (Fin.natAdd M k).val hM⟩ : Fin M) = y then
          (1 : ℝ) / ((M + M : ℕ) : ℝ)
        else 0) = (1 : ℝ) / ((M + M : ℕ) : ℝ) := by
    rw [Finset.sum_eq_single y]
    · have hMod : (⟨(Fin.natAdd M y).val % M, Nat.mod_lt (Fin.natAdd M y).val hM⟩ : Fin M) = y := by
        apply Fin.ext
        dsimp only
        rw [Fin.val_natAdd, Nat.add_comm, Nat.add_mod_right, Nat.mod_eq_of_lt y.isLt]
      simp only [hMod, ↓reduceIte]
    · intro k _ hky
      have hMod : (⟨(Fin.natAdd M k).val % M, Nat.mod_lt (Fin.natAdd M k).val hM⟩ : Fin M) = k := by
        apply Fin.ext
        dsimp only
        rw [Fin.val_natAdd, Nat.add_comm, Nat.add_mod_right, Nat.mod_eq_of_lt k.isLt]
      simp only [hMod, hky, ↓reduceIte]
    · intro h
      exact absurd (Finset.mem_univ y) h
  rw [hLeft, hRight]
  have hMNe : (M : ℝ) ≠ 0 := ne_of_gt (Nat.cast_pos.mpr hM)
  push_cast
  field_simp [hMNe]

/-- Headline Theorem 5 (Landauer Zero-Dissipation on Bijections vs Exact `ln 2` Erasure Bound):
    1. For every finite bijection `e : Fin N ≃ Fin N` and every distribution `p : Fin N → ℝ`,
       fine-grained Shannon entropy is strictly conserved (`ΔH = 0`, zero Landauer heat export).
    2. On the uniform distribution `1 / N` (`N ≥ 1`), `H(rfpUniform N) = Real.log N` and any
       bijection yields exact `ΔH = 0`.
    3. Under an explicit 2-to-1 collapse `Fin (M + M) → Fin M` (`M ≥ 1`), the pushforward of
       `rfpUniform (M + M)` equals `rfpUniform M`, fine-grained Shannon entropy drops by exact
       `Real.log 2 > 0`, and any total-entropy-preserving bath must absorb `ΔS_env ≥ Real.log 2 > 0`
       and export Landauer heat `kT * ΔS_env ≥ kT * Real.log 2 > 0` for every `kT > 0`. -/
theorem thm_rfp_landauer_zero_dissipation_vs_erasure_bound :
    (∀ (N : ℕ) (e : Fin N ≃ Fin N) (p : Fin N → ℝ) (kT : ℝ),
      rfpShannonEntropy (fun i => p (e.symm i)) = rfpShannonEntropy p ∧
      rfpShannonEntropy (fun i => p (e.symm i)) - rfpShannonEntropy p = 0 ∧
      kT * (rfpShannonEntropy p - rfpShannonEntropy (fun i => p (e.symm i))) = 0) ∧
    (∀ (N : ℕ), 0 < N → ∀ (e : Fin N ≃ Fin N),
      rfpShannonEntropy (rfpUniform N) = Real.log (N : ℝ) ∧
      rfpShannonEntropy (fun i => rfpUniform N (e.symm i)) - rfpShannonEntropy (rfpUniform N) = 0) ∧
    (∀ (M : ℕ) (hM : 0 < M),
      rfpPushforward2to1 M hM = rfpUniform M ∧
      rfpShannonEntropy (rfpUniform (M + M)) - rfpShannonEntropy (rfpPushforward2to1 M hM) =
        Real.log 2 ∧
      0 < Real.log 2 ∧
      ∀ (kT ΔS_env : ℝ), 0 < kT →
        0 ≤ ΔS_env + (rfpShannonEntropy (rfpPushforward2to1 M hM) -
          rfpShannonEntropy (rfpUniform (M + M))) →
        Real.log 2 ≤ ΔS_env ∧ kT * Real.log 2 ≤ kT * ΔS_env ∧ 0 < kT * ΔS_env) := by
  refine ⟨?_, ?_, ?_⟩
  · intro N e p kT
    have hEq : rfpShannonEntropy (fun i => p (e.symm i)) = rfpShannonEntropy p := by
      unfold rfpShannonEntropy
      exact Equiv.sum_comp e.symm (fun i => if 0 < p i then -(p i * Real.log (p i)) else 0)
    exact ⟨hEq, by linarith, by rw [hEq]; ring⟩
  · intro N hN e
    have hUnif := rfp_shannonEntropy_uniform hN
    have hEq : rfpShannonEntropy (fun i => rfpUniform N (e.symm i)) = rfpShannonEntropy (rfpUniform N) := by
      unfold rfpShannonEntropy
      exact Equiv.sum_comp e.symm
        (fun i => if 0 < rfpUniform N i then -(rfpUniform N i * Real.log (rfpUniform N i)) else 0)
    exact ⟨hUnif, by linarith⟩
  · intro M hM
    have hPush := rfp_pushforward2to1_eq_uniform hM
    have h2M : 0 < M + M := by omega
    have hH2M := rfp_shannonEntropy_uniform h2M
    have hHM := rfp_shannonEntropy_uniform hM
    have hMNe : (M : ℝ) ≠ 0 := ne_of_gt (Nat.cast_pos.mpr hM)
    have hDrop :
        rfpShannonEntropy (rfpUniform (M + M)) - rfpShannonEntropy (rfpPushforward2to1 M hM) =
          Real.log 2 := by
      rw [hPush, hH2M, hHM]
      have hCast : ((M + M : ℕ) : ℝ) = 2 * (M : ℝ) := by push_cast; ring
      rw [hCast, Real.log_mul (by norm_num) hMNe]
      ring
    have hLog2Pos : 0 < Real.log 2 := Real.log_pos (by norm_num)
    refine ⟨hPush, hDrop, hLog2Pos, ?_⟩
    intro kT ΔS_env hkT hTot
    have hS : Real.log 2 ≤ ΔS_env := by linarith
    have hQ : kT * Real.log 2 ≤ kT * ΔS_env := mul_le_mul_of_nonneg_left hS (le_of_lt hkT)
    have hQPos : 0 < kT * ΔS_env := lt_of_lt_of_le (mul_pos hkT hLog2Pos) hQ
    exact ⟨hS, hQ, hQPos⟩

/-! ## Section 6: Exact Time-Reversal Symmetry & Coarse-Grained Entropy Return vs Leaky Control -/

/-- Concrete irreversible leaky 2-port collision control collapsing distinct states onto one output. -/
def rfpLeakyStep (x : Bool × Bool) : Bool × Bool :=
  (x.1 && x.2, false)

private theorem rfp_iter_rev_fwd {α : Type*} (C S : α ≃ α) :
    ∀ (T : ℕ) (x : α),
      (fun y => C.symm (S.symm y))^[T] ((fun y => S (C y))^[T] x) = x := by
  intro T
  induction T with
  | zero =>
    intro x
    rfl
  | succ t ih =>
    intro x
    rw [Function.iterate_succ_apply, Function.iterate_succ_apply']
    simp only [Equiv.symm_apply_apply]
    exact ih x

private theorem rfp_iter_fwd_rev {α : Type*} (C S : α ≃ α) :
    ∀ (T : ℕ) (x : α),
      (fun y => S (C y))^[T] ((fun y => C.symm (S.symm y))^[T] x) = x := by
  intro T
  induction T with
  | zero =>
    intro x
    rfl
  | succ t ih =>
    intro x
    rw [Function.iterate_succ_apply, Function.iterate_succ_apply']
    simp only [Equiv.apply_symm_apply]
    exact ih x

private theorem rfp_leaky_collapse :
    ∀ T : ℕ, 0 < T →
      rfpLeakyStep^[T] (false, false) = rfpLeakyStep^[T] (false, true) := by
  intro T hT
  cases T with
  | zero => omega
  | succ t =>
    rw [Function.iterate_succ_apply, Function.iterate_succ_apply]
    rfl

/-- Headline Theorem 6 (Exact Time-Reversal Microstate & Coarse-Entropy Return vs Leaky Control):
    For any bijective collision `C : α ≃ α` and bijective streaming `S : α ≃ α`:
    1. `T`-step forward `(S ∘ C)^T` followed by `T`-step exact reverse `(C⁻¹ ∘ S⁻¹)^T` restores
       every microstate `x` identically with zero drift (and symmetrically reverse-then-forward).
    2. For every intermediate step `k ≤ T`, reversing `T - k` steps from beat `T` lands identically
       on the forward beat-`k` microstate, so any coarse-grained observable or spatial block entropy
       `H_coarse : α → ℝ` retraces its forward trajectory symmetrically back to `H_coarse x`.
    3. On the concrete leaky irreversible control `rfpLeakyStep`, for every horizon `T ≥ 1` and
       every candidate pseudo-inverse `G`, there exists an initial microstate that `G^[T]` fails
       to recover. -/
theorem thm_rfp_exact_time_reversal_and_coarse_entropy_return :
    (∀ {α : Type*} (C S : α ≃ α) (T : ℕ) (x : α),
      (fun y => C.symm (S.symm y))^[T] ((fun y => S (C y))^[T] x) = x ∧
      (fun y => S (C y))^[T] ((fun y => C.symm (S.symm y))^[T] x) = x) ∧
    (∀ {α : Type*} (C S : α ≃ α) (H_coarse : α → ℝ) (T k : ℕ), k ≤ T → ∀ x : α,
      (fun y => C.symm (S.symm y))^[T - k] ((fun y => S (C y))^[T] x) =
        (fun y => S (C y))^[k] x ∧
      H_coarse ((fun y => C.symm (S.symm y))^[T - k] ((fun y => S (C y))^[T] x)) =
        H_coarse ((fun y => S (C y))^[k] x) ∧
      H_coarse ((fun y => C.symm (S.symm y))^[T] ((fun y => S (C y))^[T] x)) = H_coarse x) ∧
    (∀ (G : Bool × Bool → Bool × Bool) (T : ℕ), 0 < T →
      ∃ x : Bool × Bool, G^[T] (rfpLeakyStep^[T] x) ≠ x) := by
  refine ⟨?_, ?_, ?_⟩
  · intro _ C S T x
    exact ⟨rfp_iter_rev_fwd C S T x, rfp_iter_fwd_rev C S T x⟩
  · intro _ C S H_coarse T k hk x
    have hSplit :
        (fun y => S (C y))^[T] x =
          (fun y => S (C y))^[T - k] ((fun y => S (C y))^[k] x) := by
      rw [← Function.iterate_add_apply, Nat.sub_add_cancel hk]
    have hMid :
        (fun y => C.symm (S.symm y))^[T - k] ((fun y => S (C y))^[T] x) =
          (fun y => S (C y))^[k] x := by
      rw [hSplit]
      exact rfp_iter_rev_fwd C S (T - k) _
    have hFull := rfp_iter_rev_fwd C S T x
    exact ⟨hMid, congrArg H_coarse hMid, congrArg H_coarse hFull⟩
  · intro G T hT
    have hColl := rfp_leaky_collapse T hT
    by_cases h0 : G^[T] (rfpLeakyStep^[T] (false, false)) = (false, false)
    · refine ⟨(false, true), ?_⟩
      rw [← hColl, h0]
      decide
    · exact ⟨(false, false), h0⟩

end ReversibleFluidicAndHoneycombPulseComputer
end Vibe
