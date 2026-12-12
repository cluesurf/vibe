module

public import Work.Base.BinaryTetrahedral
public import Vibe.Base.Q8

/-!
Thin re-export shim forwarding `Vibe.Base.BinaryTetrahedral.*` to `Work.Base.BinaryTetrahedral.*`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace BinaryTetrahedral

export Work.Base.BinaryTetrahedral (
  omegaC
  omegaC2
  eisAdd
  eisSub
  eisMul
  eisConj
  eisScale
  eisSum7
  eisToC
  omegaC_sq
  omegaC_sum
  omegaC_cube
  omegaC2_eq
  omegaC2_sq
  omegaC2_cube
  star_omegaC
  eisToC_add
  eisToC_sub
  eisToC_mul
  eisToC_conj
  eisToC_scale
  eisToC_scale_nat
  eisToC_sum7
  sl23Q8
  sl23T
  sl23Mat
  q8IdxMul
  q8IdxConjT
  q8IdxInv
  sl23Mul
  sl23Inv
  sl23ConjClass
  sl23ClassRep
  sl23ClassOf
  classSize2T
  char2TCoeff
  char2T
  charInner2T
  rep3Int
  rep2Int
  rep2
  sl23Mat_det_one
  sl23Mat_inj
  sl23Mat_surj
  sl23Mat_zero
  sl23Mat_mul
  sl23Mat_inv_left
  sl23Mul_assoc
  sl23Mul_zero_left
  sl23Mul_zero_right
  sl23Mul_inv_left
  sl23Mul_inv_right
  sl23ConjClass_card
  sl23ConjClass_disjoint
  sl23ConjClass_mem_iff
  classSize2T_sum
  char2T_eq_eisToC
  char2T_orthonormal
  char2T_col_orth
  char2T_sum_dim_sq
  rep3Int_zero
  rep3Int_mul
  rep2_zero
  rep2_mul
  rep2_unitary
  rep2_det_one
  rep2_mem_specialUnitaryGroup
  rep2_trace
  Quat2
  Quat2.mk
  Quat2.mk.injEq
  Quat2.a
  Quat2.b
  Quat2.c
  Quat2.d
  quat2One
  quat2Neg
  quat2Conj
  quat2Dot
  quat2Norm4
  quat2RawMul
  quat2IsEven
  quat2Mul
  quat2HGen
  quat2QI
  quat2QJ
  quat2QK
  quat2ConjByH
  q8UnitsList
  halfUnits2TList
  hurwitz2TList
  isHurwitz2T
  hurwitz2T
  hurwitz2TList_length
  hurwitz2TList_eq_map
  hurwitz2T_inj
  hurwitz2TList_nodup
  hurwitz2T_mem
  hurwitz2T_idx_exists
  isHurwitz2T_iff_mem
  hurwitz2T_one_mem
  hurwitz2T_norm4
  hurwitz2T_mul_even
  hurwitz2T_mul_mem
  hurwitz2T_conj_mem
  hurwitz2T_one_mul
  hurwitz2T_mul_one
  hurwitz2T_inv_left
  hurwitz2T_inv_right
  hurwitz2T_mul_assoc
  isHurwitz2T_one
  isHurwitz2T_mul
  isHurwitz2T_conj
)

end BinaryTetrahedral
end Base
end Vibe

end
