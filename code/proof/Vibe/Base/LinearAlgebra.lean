module

public import Work.Base.LinearAlgebra

/-!
Thin re-export shim forwarding `Vibe.Base.LA.*` to `Work.Base.LA.*`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace LA

export Work.Base.LA (
  det_fin4_eq_sum
  invProjPlus
  invProjMinus
  invProjPlus_sq
  invProjMinus_sq
  invProj_orth
  invProj_sum
  trace_smul
  invSqrt2R
  invSqrt2C
  invSqrt2R_mul_self
  invSqrt2R_sq
  invSqrt2R_pow4
  star_invSqrt2C
  invSqrt2C_mul_self
  frobSqC
  frobSqC_zero
  frobSqC_nonneg
  frobSqC_eq_zero_iff
  frobSqC_mul_left_unitary
  frobSqC_mul_right_unitary
  bernoulli_add_real
  bernoulli_sub_real
  pow_lt_one_real
  pow_lt_pow_of_lt_one_real
  pow_antitone_exp_real
  pow_mono_base_real
  pow_lt_pow_of_lt_real
  inv_mul_pow_real
)

end LA
end Base
end Vibe

end
