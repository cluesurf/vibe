module

public import Work.Base.Spectral

/-!
Thin re-export shim forwarding `Vibe.Base.Spectral.*` to `Work.Base.Spectral.*`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace Spectral

export Work.Base.Spectral (
  blockOffDiag
  blockOffDiag_nonneg
  blockMatPow
  blockMatPow_weighted
  blockMatPow_unweighted
  gst_sym2_diag
  rayleigh_bounds
  cauchy_schwarz_fin_sq
  sum_ite_eq_real
  sum_ite_two_real
)

end Spectral
end Base
end Vibe

end
