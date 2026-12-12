module

public import Work.Base.Fin24

/-!
Thin re-export shim forwarding `Vibe.Base.Fin24.*` to `Work.Base.Fin24.*`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace Fin24

export Work.Base.Fin24 (
  countPred24
  allPred24
  uniquePred24
  findFirst24
  finset_card_pred_equiv
  countPred24_eq_card
  countPred24_eq_sum
  allPred24_eq_true_iff
  countPred24_comp_equiv
  allPred24_comp_equiv
  countPred24_eq_one_iff
  uniquePred24_eq_some_iff
  uniquePred24_comp_equiv
  uniquePred24_comp_equiv_fwd
  countPred24_congr
  allPred24_congr
  uniquePred24_congr
  findFirst24_unique
  mod3_add_mod3
  add_mod3_congr
  mul_mod3_left
  mul_mod3_right
  mul_mod3_congr
  symp_strip_mod3
  sumFinAux
  sumFin
  sumFinAux_eq_sum_range
  sumFin_eq_sum
  sumFinAux_mod3_congr
  sumFinAux_shift
  sumFin_zero
  sumFin_const
  sumFin_add
  sumFin_mul_left
  sumFin_mul_right
  sumFin_mod3_congr
  sumFin_zero_mod3
  sumFin_swap
  sumFin_zero_except
  sumFin_le
  sumFin_ge
  sumFin23_split
  sumFin23_split21
  Vec48
  symp48
  linComb48
  symp48_skew
  symp48_congr_left
  symp48_congr_right
  symp48_add_left
  symp48_add_right
  symp48_scale_left
  symp48_scale_right
  symp48_scale_left_raw
  symp48_scale_right_raw
  symp48_linComb_left
  symp48_linComb_right
  nodupBool
  nodup_of_nodupBool
  forall_mem_of_all
  forall2_mem_of_all
  fin3_cases
  fin4_cases
)

end Fin24
end Base
end Vibe

end
