#![forbid(unsafe_code)]
#![deny(warnings)]

//! Shared, exact discrete primitives for `@cluesurf/vibe` Rust crates:
//! - `d4`: 24-cell / `D_4` root system and self-duality
//! - `quat`: `SU(2)` unit quaternions and the 24-element Hurwitz binary tetrahedral group `2T`
//! - `cyclotomic`: exact `Z[zeta_9]` and `Z[zeta_9][1/6]` arithmetic
//! - `e8`: 240 `E_8` roots and Conway-Sloane nearest-point decoder
//! - `json`: deterministic finite-checked `serde_json` helpers

pub mod cyclotomic;
pub mod d4;
pub mod e8;
pub mod json;
pub mod quat;
