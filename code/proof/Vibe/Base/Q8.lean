module

public import Work.Base.Q8

/-!
Thin re-export shim forwarding `Vibe.Base.Q8.*` to `Work.Base.Q8.*`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace Q8

export Work.Base.Q8 (
  gAdd
  gSub
  gMul
  gConj
  gMulI
  gScale
  gToC
  gToC_add
  gToC_sub
  gToC_mul
  gToC_conj
  gToC_mulI
  gToC_scale
  mul
  inv
  matInt
  mat
  matInt_mul
  matInt_adj
  matInt_inv_left
  matInt_inv_right
  mat_zero
  mat_mul
  mat_conjTranspose
  mat_unit_left
  mat_unit_right
  mat_nonabelian
  plaq3_trace_inv
  plaq4_trace_inv
  matter_link_cov
)

end Q8
end Base
end Vibe

end
