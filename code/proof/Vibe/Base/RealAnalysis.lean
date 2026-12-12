module

public import Work.Base.RealAnalysis

/-!
Thin re-export shim forwarding `Vibe.Base.RealAnalysis.*` to `Work.Base.RealAnalysis.*`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace RealAnalysis

export Work.Base.RealAnalysis (
  nonneg_of_hasDerivAt_nonneg
  nonneg_of_hasDerivAt_nonneg_global
  one_sub_cos_taylor4_bounds
  two_sin_sq_half
  sin_sq_half_add_sub
  one_sub_cos_ge_jordan
  cos_add_two_pi
  sin_pi_div_18_bounds
  arctan_cubic_bounds
  arctan_cubic_lower_unit
  cayley_unitary_scalar
  phaseC
  phaseC_eq
  phaseC_re
  phaseC_im
  phaseC_conj
  phaseC_mul
  phaseC_zero
  phaseC_pow
  phaseC_mul_neg
  phaseC_neg_mul
  phaseC_mul_conj
  phaseC_conj_mul
  phaseC_normSq
  lt_sqrt_of_sq_lt
  le_sqrt_of_sq_le
  sqrt_lt_of_lt_sq
  sqrt_pos_of_pos
  pow4_le_pow4
  pow4_lt_pow4
  exp_le_exp
  exp_pow
  log_pow
  log_lt_log_of_pos
  log_le_log_of_pos
  log_neg_of_pos_lt_one
  pow_eq_exp_neg_mass
  archimedean_inv_lt
  geomPartialSumReal
  geomPartialSum_mul
  geomPartialSum_nonneg
  sum_range_telescope
  sum_range_const
  pow_le_one_real
  sum_range_pow_le_nat
  geom_sum_step
  exists_log_radius
)

end RealAnalysis
end Base
end Vibe

end
