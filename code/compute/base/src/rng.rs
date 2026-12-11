//! Deterministic seeded PRNG wrapper backed by `rand_chacha::ChaCha20Rng`.

use rand::{Rng, SeedableRng};
use rand_chacha::ChaCha20Rng;

/// Deterministic cryptographic-quality PRNG (`ChaCha20Rng`) with explicit `u64` seeding.
#[derive(Clone, Debug)]
pub struct DetRng(ChaCha20Rng);

impl DetRng {
    pub fn from_seed_u64(seed: u64) -> Self {
        Self(ChaCha20Rng::seed_from_u64(seed))
    }

    #[inline]
    pub fn next_u64(&mut self) -> u64 {
        self.0.gen::<u64>()
    }

    #[inline]
    pub fn next_f64(&mut self) -> f64 {
        self.0.gen::<f64>()
    }

    #[inline]
    pub fn gen_range_usize(&mut self, upper: usize) -> usize {
        self.0.gen_range(0..upper)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn det_rng_reproducible() {
        let mut a = DetRng::from_seed_u64(42);
        let mut b = DetRng::from_seed_u64(42);
        for _ in 0..16 {
            assert_eq!(a.next_u64(), b.next_u64());
        }
    }
}
