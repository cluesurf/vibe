module

public import Work.Base.D4Roots

/-!
Thin re-export shim forwarding `Vibe.Base.D4.*` to `Work.Base.D4.*`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace D4

export Work.Base.D4 (
  deltaZ
  deltaR
  deltaZ_cast
  posRoot
  root24
  root24PosNeg
  z4Neighbor
  posRoot_normSq
  posRoot_moment2
  posRoot_moment4
  root24_normSq
  root24_moment1
  root24_moment2
  root24_moment3
  root24_moment4
  root24PosNeg_normSq
  root24PosNeg_moment1
  root24PosNeg_moment2
  root24PosNeg_moment3
  root24PosNeg_moment4
  z4Neighbor_normSq
  z4Neighbor_moment1
  z4Neighbor_moment2
  z4Neighbor_moment4
  root24_sum_dot_sq
  root24_sum_dot_pow4
  posRoot_sum_dot_sq
  posRoot_sum_dot_pow4
  root24PosNeg_sum_dot_sq
  root24PosNeg_sum_dot_pow4
)

end D4
end Base
end Vibe

end
