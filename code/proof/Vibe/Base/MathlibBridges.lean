module

public import Work.Base.MathlibBridges
public import Vibe.Base.BinaryTetrahedral
public import Vibe.Base.D4Roots
public import Vibe.Base.LinearAlgebra
public import Vibe.Base.Q8

/-!
Thin re-export shim forwarding `Vibe.Base.MathlibBridges.*` to `Work.Base.MathlibBridges.*`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace MathlibBridges

export Work.Base.MathlibBridges (
  d4Bilin
  d4RootEmb
  d4RootIndex
  d4DotZ
  d4ReflectIdx
  d4RootPairing
  d4RootPairing_isRootSystem
  d4RootPairing_isReduced
  d4RootPairing_isCrystallographic
  q8Mat_mem_specialUnitaryGroup
  q8ToQuatGroup
  quatGroupToQ8
  q8ToQuatGroup_left_inv
  q8ToQuatGroup_right_inv
  q8ToQuatGroup_mul
  quatGroupToQ8_mul
  quatGroupToSU2
  quatGroupToSU2_injective
  det_block_lower_triangular_real
  posDef_fromBlocks11
  posDef_fin2_sylvester
  posDef_fin3_sylvester
  cyclotomic_three_int
  cyclotomic_nine_int
  isPrimitiveRoot_omega_complex
  isPrimitiveRoot_zeta9_complex
  isPrimitiveRoot_zeta18_complex
  zeta9_aeval_cyclotomic9
  zeta18_norm_eq_one
  sl23ToSL
  sl23ToSL_bijective
  sl23EquivSL
  sl23ToSU2
  sl23ToSU2_injective
  quat2ToRatQuat
  hurwitz2T_ratQuat_normSq
  hurwitz2T_ratQuat_mul
  mat2OfRealQuat
  mat2OfRealQuat_mul
  realQuatToSU2
  twiceGramZsqrtd
  IsLorentzZsqrtd
  twiceGramZsqrtd_det
  isLorentzZsqrtd_one
  isLorentzZsqrtd_mul
  det_eq_pm_one_of_isLorentzZsqrtd
  eta4
  boostDirMat
  boostDir_preserves_eta_and_det_one
  posDef_fin2_real_sylvester
  mem_unitaryGroup_of_conjTranspose_mul
  unitaryGroup_normSq_preserved
)

end MathlibBridges
end Base
end Vibe

end
