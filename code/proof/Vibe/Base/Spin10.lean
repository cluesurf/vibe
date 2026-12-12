module

public import Work.Base.Spin10

/-!
Thin re-export shim forwarding `Vibe.Base.Spin10.*` to `Work.Base.Spin10.*`.
-/

set_option autoImplicit false

@[expose] public section

namespace Vibe
namespace Base
namespace Spin10

export Work.Base.Spin10 (
  Weyl16State
  Weyl16State.mk
  Weyl16State.mk.injEq
  Weyl16State.sixY
  Weyl16State.twoT3
  Weyl16State.triality
  Weyl16State.isDoublet
  Weyl16State.colorSign
  Weyl16State.colorWeight
  Weyl16State.sixQ
  sixQ
  weyl16
  y6
  su2Weight
  su3Weight
  chargeQ
  weakT3
  anomaly_u1_cubic
  anomaly_su2_u1
  anomaly_su3_u1
  anomaly_grav_u1
  anomaly_su3_cubic
  witten_su2_doublets
  z6_center_congruence
  sum_chargeQ
  sum_chargeQ_cubed
  sum_chargeQ_sq
  sum_weakT3_sq
  weinberg_three_eighths
)

end Spin10
end Base
end Vibe

end
