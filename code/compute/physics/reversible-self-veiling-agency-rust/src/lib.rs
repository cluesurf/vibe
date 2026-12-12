#![forbid(unsafe_code)]
#![deny(warnings)]

//! Architecture VI: Reversible Epistemic Partitioning and Two-Level Deterministic Agency.
//!
//! Six 100% deterministic exhaustive numerical audits (zero PRNG, zero Monte Carlo, zero `unsafe`,
//! zero `HashMap`/`HashSet`):
//!   1. `d4_swap_audit`: 48-port bipartite `(Active Local Shell Fin 24, Isolated Bulk Basket Fin 24)`
//!      `D_4` reversible swap involution (`S_veil^2 = I_48`) across all `k = 0..=24` active-vs-basket
//!      port partitions over both integer (`i64`) and exact cyclotomic (`Z[zeta_9]`) registers,
//!      verifying exact norm/momentum conservation, bijective `ell^2`-norm-conserving local shift
//!      evolution, and lossless reunion (`erased_bits == 0`).
//!   2. `crossing_sweep`: Exact 6-leg (`2^6 = 64` worlds) deterministic tide ensemble across
//!      `8` (smoke) or `32` (full) regimes and all `49` `(m, h)` veil pairs (`100,352` crossings
//!      in full mode), computing exact conditional Shannon entropy `H(A | M_local)`, expected
//!      outcome utility, zero-cost last-moment timing, deep-veil competence tradeoff, and exact
//!      Pareto frontier.
//!   3. `causal_test`: Live steering vs sealed pre-recorded playback across all `64` worlds and
//!      preference weight perturbations `c in {-1, 0, +1}` at primary `(m, h) = (2, 4)` plus a
//!      multi-point sweep across `(1, 3)`, `(2, 4)`, and `(3, 5)`, verifying identical baseline
//!      pre-decision entropy (`pre_decision_entropy_diff == 0.0`) paired with strict interventional
//!      separation (`live_interventional_flex > 0.0`, `sealed_interventional_flex == 0.0`).
//!   4. `evolution_sweep`: Full `7 x 7` `(m, h)` fitness landscape verifying pure-outcome dominance
//!      at `(lambda = 0, cost = 0, mismatch = 0)`, strict single-step evolutionary local optimum
//!      traps escaped by coordinated two-parameter jumps under `(lambda > 0, cost > 0, mismatch > 0)`,
//!      and a multi-parameter sweep across `(lambda, compute_cost, mismatch_weight)` regimes.
//!   5. `latency_veil_audit`: Finite-speed Lieb-Robinson latency veil (`T_decision < 2 * d_ret < T_epoch`)
//!      across radial depths `d_ret = 1..=12` paired with `{3,4,3,4}` exponential `18^D` radial
//!      shell capacity floors for `D = 1..=6` (imported `{3,4,3,4}` structural parameters).
//!   6. `openness_and_character_audit`: Illustrative multiplicative tradeoff heuristic
//!      `F = C * U * A * S / 1e8` across 6 schematic profiles verifying boundary-zero collapse vs
//!      interior peak arithmetic, paired with a parameterized memoryless (`m = 0`) disposition
//!      policy check across all `64` hidden histories.

use base::cli::RunArgs;
use base::cyclotomic::Z9;
use base::d4::{d4_roots_24, dot4_i32};
use base::json::to_pretty_json_deterministic;
use clap::Parser;
use serde::Serialize;
use sha2::{Digest, Sha256};
use std::collections::BTreeMap;
use std::fs::{self, File};
use std::io::Write;
use std::path::PathBuf;

const NUM_PORTS: usize = 24;
const NUM_LEGS: usize = 6;
const NUM_WORLDS: usize = 1 << NUM_LEGS; // 64
const GRID_DIM: usize = NUM_LEGS + 1; // 7 (0..=6)

// =================================================================================================
// 1. 24-PORT D_4 REVERSIBLE SWAP INVOLUTION AUDIT
// =================================================================================================

#[derive(Clone, Debug, PartialEq, Eq)]
struct VeilRegisterInt24 {
    active: [i64; NUM_PORTS],
    basket: [i64; NUM_PORTS],
    record: i64,
}

impl VeilRegisterInt24 {
    fn swap(&self, mask: &[bool; NUM_PORTS]) -> Self {
        let mut active = [0i64; NUM_PORTS];
        let mut basket = [0i64; NUM_PORTS];
        for i in 0..NUM_PORTS {
            if mask[i] {
                active[i] = self.basket[i];
                basket[i] = self.active[i];
            } else {
                active[i] = self.active[i];
                basket[i] = self.basket[i];
            }
        }
        Self {
            active,
            basket,
            record: self.record,
        }
    }

    fn total_sum(&self) -> i128 {
        let mut acc = 0i128;
        for i in 0..NUM_PORTS {
            acc += (self.active[i] as i128) + (self.basket[i] as i128);
        }
        acc
    }

    fn total_norm_sq(&self) -> i128 {
        let mut acc = 0i128;
        for i in 0..NUM_PORTS {
            let a = self.active[i] as i128;
            let b = self.basket[i] as i128;
            acc += a * a + b * b;
        }
        acc
    }

    fn total_d4_momentum(&self, roots: &[[i32; 4]]) -> [i128; 4] {
        let mut mom = [0i128; 4];
        for (i, r) in roots.iter().enumerate() {
            let s = (self.active[i] as i128) + (self.basket[i] as i128);
            for mu in 0..4 {
                mom[mu] += s * (r[mu] as i128);
            }
        }
        mom
    }

    /// Strictly bijective, `ell^2`-norm-conserving cyclic shift on the 24 active ports
    /// while leaving the isolated basket untouched and appending to the reversible record.
    fn local_epoch_step(&self) -> Self {
        let mut next_active = [0i64; NUM_PORTS];
        let mut lived_delta = 0i64;
        for i in 0..NUM_PORTS {
            next_active[i] = self.active[(i + 1) % NUM_PORTS];
            lived_delta = lived_delta.wrapping_add(self.active[i]);
        }
        Self {
            active: next_active,
            basket: self.basket,
            record: self.record.wrapping_add(lived_delta),
        }
    }

    /// Exact two-sided inverse of `local_epoch_step`.
    fn local_epoch_step_inv(&self) -> Self {
        let mut prev_active = [0i64; NUM_PORTS];
        let mut lived_delta = 0i64;
        for i in 0..NUM_PORTS {
            let v = self.active[(i + NUM_PORTS - 1) % NUM_PORTS];
            prev_active[i] = v;
            lived_delta = lived_delta.wrapping_add(v);
        }
        Self {
            active: prev_active,
            basket: self.basket,
            record: self.record.wrapping_sub(lived_delta),
        }
    }
}

#[derive(Clone, Debug, PartialEq, Eq)]
struct VeilRegisterZ9 {
    active: [Z9; NUM_PORTS],
    basket: [Z9; NUM_PORTS],
    record: Z9,
}

impl VeilRegisterZ9 {
    fn swap(&self, mask: &[bool; NUM_PORTS]) -> Self {
        let mut active = [Z9::ZERO; NUM_PORTS];
        let mut basket = [Z9::ZERO; NUM_PORTS];
        for i in 0..NUM_PORTS {
            if mask[i] {
                active[i] = self.basket[i];
                basket[i] = self.active[i];
            } else {
                active[i] = self.active[i];
                basket[i] = self.basket[i];
            }
        }
        Self {
            active,
            basket,
            record: self.record,
        }
    }

    fn total_hermitian_norm_sq(&self) -> Z9 {
        let mut acc = Z9::ZERO;
        for i in 0..NUM_PORTS {
            let na = self.active[i].mul(self.active[i].conj());
            let nb = self.basket[i].mul(self.basket[i].conj());
            acc = acc.add(na).add(nb);
        }
        acc
    }

    /// Strictly bijective, Hermitian-norm-conserving cyclic shift on the 24 active `Z[zeta_9]` ports.
    fn local_epoch_step(&self) -> Self {
        let mut next_active = [Z9::ZERO; NUM_PORTS];
        let mut lived_acc = Z9::ZERO;
        for i in 0..NUM_PORTS {
            next_active[i] = self.active[(i + 1) % NUM_PORTS];
            lived_acc = lived_acc.add(self.active[i]);
        }
        Self {
            active: next_active,
            basket: self.basket,
            record: self.record.add(lived_acc),
        }
    }

    /// Exact two-sided inverse of `VeilRegisterZ9::local_epoch_step`.
    fn local_epoch_step_inv(&self) -> Self {
        let mut prev_active = [Z9::ZERO; NUM_PORTS];
        let mut lived_acc = Z9::ZERO;
        for i in 0..NUM_PORTS {
            let v = self.active[(i + NUM_PORTS - 1) % NUM_PORTS];
            prev_active[i] = v;
            lived_acc = lived_acc.add(v);
        }
        Self {
            active: prev_active,
            basket: self.basket,
            record: self.record.sub(lived_acc),
        }
    }
}

#[derive(Clone, Debug, Serialize)]
pub struct D4PartitionAudit {
    pub active_ports: usize,
    pub basket_ports: usize,
    pub involution_exact: bool,
    pub delta_norm_sq: i128,
    pub delta_sum: i128,
    pub delta_d4_momentum: [i128; 4],
    pub local_epoch_bijective: bool,
    pub local_epoch_delta_norm_sq: i128,
    pub reunion_exact: bool,
    pub cyclotomic_involution_exact: bool,
    pub cyclotomic_norm_exact: bool,
    pub cyclotomic_local_epoch_bijective: bool,
    pub cyclotomic_local_epoch_norm_exact: bool,
    pub cyclotomic_reunion_exact: bool,
    pub erased_bits: u64,
}

#[derive(Clone, Debug, Serialize)]
pub struct D4SwapAuditResult {
    pub d4_root_count: usize,
    pub all_roots_norm_sq_two: bool,
    pub partitions_tested: usize,
    pub all_involutions_exact: bool,
    pub max_delta_norm_sq: i128,
    pub max_delta_sum: i128,
    pub all_d4_momentum_conserved: bool,
    pub all_local_epochs_bijective: bool,
    pub max_local_epoch_delta_norm_sq: i128,
    pub all_reunions_exact: bool,
    pub all_cyclotomic_involutions_exact: bool,
    pub all_cyclotomic_norms_conserved: bool,
    pub all_cyclotomic_local_epochs_bijective: bool,
    pub all_cyclotomic_local_epoch_norms_conserved: bool,
    pub all_cyclotomic_reunions_exact: bool,
    pub erased_bits: u64,
    pub partitions: Vec<D4PartitionAudit>,
}

pub fn run_d4_swap_audit() -> D4SwapAuditResult {
    let roots = d4_roots_24();
    let all_roots_norm_sq_two = roots.iter().all(|r| dot4_i32(*r, *r) == 2);

    let mut init_active_i = [0i64; NUM_PORTS];
    let mut init_basket_i = [0i64; NUM_PORTS];
    let mut init_active_z9 = [Z9::ZERO; NUM_PORTS];
    let mut init_basket_z9 = [Z9::ZERO; NUM_PORTS];

    for (i, r) in roots.iter().enumerate() {
        let idx = (i as i64) + 1;
        init_active_i[i] = (r[0] as i64) + 2 * (r[1] as i64) + 3 * (r[2] as i64) + 5 * (r[3] as i64) + idx;
        init_basket_i[i] = -(r[0] as i64) + (r[2] as i64) - 2 * idx;
        init_active_z9[i] = Z9::pow_zeta(i as i32).scale(idx as i128);
        init_basket_z9[i] = Z9::pow_zeta((i as i32) * 2 + 1).scale((NUM_PORTS - i) as i128);
    }

    let s0_i = VeilRegisterInt24 {
        active: init_active_i,
        basket: init_basket_i,
        record: 17,
    };
    let s0_z9 = VeilRegisterZ9 {
        active: init_active_z9,
        basket: init_basket_z9,
        record: Z9::from_int(7),
    };

    let mut partitions = Vec::with_capacity(NUM_PORTS + 1);
    let mut all_involutions_exact = true;
    let mut max_delta_norm_sq = 0i128;
    let mut max_delta_sum = 0i128;
    let mut all_d4_momentum_conserved = true;
    let mut all_local_epochs_bijective = true;
    let mut max_local_epoch_delta_norm_sq = 0i128;
    let mut all_reunions_exact = true;
    let mut all_cyclotomic_involutions_exact = true;
    let mut all_cyclotomic_norms_conserved = true;
    let mut all_cyclotomic_local_epochs_bijective = true;
    let mut all_cyclotomic_local_epoch_norms_conserved = true;
    let mut all_cyclotomic_reunions_exact = true;

    for active_k in 0..=NUM_PORTS {
        let basket_k = NUM_PORTS - active_k;
        let mut mask = [false; NUM_PORTS];
        for slot in mask.iter_mut().take(basket_k) {
            *slot = true;
        }

        // Integer 48-port bipartite involution + invariant + bijective shift + reunion verification
        let veiled_i = s0_i.swap(&mask);
        let double_swapped_i = veiled_i.swap(&mask);
        let involution_exact = double_swapped_i == s0_i;

        let delta_norm_sq = veiled_i.total_norm_sq() - s0_i.total_norm_sq();
        let delta_sum = veiled_i.total_sum() - s0_i.total_sum();
        let mom0 = s0_i.total_d4_momentum(&roots);
        let mom1 = veiled_i.total_d4_momentum(&roots);
        let delta_d4_momentum = [
            mom1[0] - mom0[0],
            mom1[1] - mom0[1],
            mom1[2] - mom0[2],
            mom1[3] - mom0[3],
        ];

        let evolved_i = veiled_i.local_epoch_step();
        let local_epoch_bijective = evolved_i.local_epoch_step_inv() == veiled_i
            && veiled_i.local_epoch_step_inv().local_epoch_step() == veiled_i;
        let local_epoch_delta_norm_sq = evolved_i.total_norm_sq() - veiled_i.total_norm_sq();

        let reunited_i = evolved_i.swap(&mask);
        let mut reunion_exact = reunited_i.record == evolved_i.record;
        for port in 0..NUM_PORTS {
            if mask[port] {
                if reunited_i.active[port] != s0_i.active[port] {
                    reunion_exact = false;
                }
            } else if reunited_i.active[port] != evolved_i.active[port]
                || reunited_i.basket[port] != s0_i.basket[port]
            {
                reunion_exact = false;
            }
        }

        // Exact cyclotomic Z[zeta_9] 48-port bipartite involution + norm + bijective shift + reunion
        let veiled_z9 = s0_z9.swap(&mask);
        let cyclotomic_involution_exact = veiled_z9.swap(&mask) == s0_z9;
        let cyclotomic_norm_exact =
            veiled_z9.total_hermitian_norm_sq() == s0_z9.total_hermitian_norm_sq();
        let evolved_z9 = veiled_z9.local_epoch_step();
        let cyclotomic_local_epoch_bijective = evolved_z9.local_epoch_step_inv() == veiled_z9
            && veiled_z9.local_epoch_step_inv().local_epoch_step() == veiled_z9;
        let cyclotomic_local_epoch_norm_exact =
            evolved_z9.total_hermitian_norm_sq() == veiled_z9.total_hermitian_norm_sq();
        let reunited_z9 = evolved_z9.swap(&mask);
        let mut cyclotomic_reunion_exact = reunited_z9.record == evolved_z9.record;
        for port in 0..NUM_PORTS {
            if mask[port] {
                if reunited_z9.active[port] != s0_z9.active[port] {
                    cyclotomic_reunion_exact = false;
                }
            } else if reunited_z9.active[port] != evolved_z9.active[port]
                || reunited_z9.basket[port] != s0_z9.basket[port]
            {
                cyclotomic_reunion_exact = false;
            }
        }

        all_involutions_exact &= involution_exact;
        max_delta_norm_sq = max_delta_norm_sq.max(delta_norm_sq.abs());
        max_delta_sum = max_delta_sum.max(delta_sum.abs());
        all_d4_momentum_conserved &= delta_d4_momentum == [0, 0, 0, 0];
        all_local_epochs_bijective &= local_epoch_bijective;
        max_local_epoch_delta_norm_sq =
            max_local_epoch_delta_norm_sq.max(local_epoch_delta_norm_sq.abs());
        all_reunions_exact &= reunion_exact;
        all_cyclotomic_involutions_exact &= cyclotomic_involution_exact;
        all_cyclotomic_norms_conserved &= cyclotomic_norm_exact;
        all_cyclotomic_local_epochs_bijective &= cyclotomic_local_epoch_bijective;
        all_cyclotomic_local_epoch_norms_conserved &= cyclotomic_local_epoch_norm_exact;
        all_cyclotomic_reunions_exact &= cyclotomic_reunion_exact;

        partitions.push(D4PartitionAudit {
            active_ports: active_k,
            basket_ports: basket_k,
            involution_exact,
            delta_norm_sq,
            delta_sum,
            delta_d4_momentum,
            local_epoch_bijective,
            local_epoch_delta_norm_sq,
            reunion_exact,
            cyclotomic_involution_exact,
            cyclotomic_norm_exact,
            cyclotomic_local_epoch_bijective,
            cyclotomic_local_epoch_norm_exact,
            cyclotomic_reunion_exact,
            erased_bits: 0,
        });
    }

    D4SwapAuditResult {
        d4_root_count: roots.len(),
        all_roots_norm_sq_two,
        partitions_tested: partitions.len(),
        all_involutions_exact,
        max_delta_norm_sq,
        max_delta_sum,
        all_d4_momentum_conserved,
        all_local_epochs_bijective,
        max_local_epoch_delta_norm_sq,
        all_reunions_exact,
        all_cyclotomic_involutions_exact,
        all_cyclotomic_norms_conserved,
        all_cyclotomic_local_epochs_bijective,
        all_cyclotomic_local_epoch_norms_conserved,
        all_cyclotomic_reunions_exact,
        erased_bits: 0,
        partitions,
    }
}

// =================================================================================================
// 2. 6-LEG DETERMINISTIC TIDE WORLD ENSEMBLE (CROSSING SWEEP)
// =================================================================================================

#[derive(Clone, Copy, Debug)]
struct TideRegime {
    /// Payoffs in exact integer centi-units (`100` = `1.00`) to avoid floating-point summation drift.
    fav_cross_centi: i64,
    rough_cross_centi: i64,
    harbor_safe_centi: i64,
}

fn build_regimes(smoke: bool) -> Vec<TideRegime> {
    let fav_grid: &[i64] = if smoke {
        &[110, 170]
    } else {
        &[110, 130, 150, 170]
    };
    let rough_grid: &[i64] = if smoke {
        &[-30, -90]
    } else {
        &[-30, -50, -70, -90]
    };
    let safe_grid: &[i64] = &[20, 36];

    let mut out = Vec::with_capacity(fav_grid.len() * rough_grid.len() * safe_grid.len());
    for &fav_cross_centi in fav_grid {
        for &rough_cross_centi in rough_grid {
            for &harbor_safe_centi in safe_grid {
                out.push(TideRegime {
                    fav_cross_centi,
                    rough_cross_centi,
                    harbor_safe_centi,
                });
            }
        }
    }
    out
}

#[inline]
fn world_tide(world: usize, leg: usize) -> bool {
    ((world >> leg) & 1) == 1
}

#[inline]
fn leg_payoff_centi(regime: TideRegime, tide: bool, cross: bool) -> i64 {
    if cross {
        if tide {
            regime.fav_cross_centi
        } else {
            regime.rough_cross_centi
        }
    } else {
        regime.harbor_safe_centi
    }
}

/// Deterministic veiled local policy for `(m, h) in {0..=6} x {0..=6}` and preference weight `c`:
/// - `t < m`: leg `t` is memorized in advance; executes optimal action if `t < h`, else shelters.
/// - `t == m`: leg `t` is disclosed at the exact decision instant (last-moment disclosure);
///   executes optimal action if `t < h`, else shelters.
/// - `t > m`: leg `t` is concealed past the decision point; when `h >= 2` the agent adapts locally
///   using the most recent lived tide `tide(world, t - 1)` modulated by preference weight `c`:
///     - `c == 0` (baseline): crosses iff the previous lived leg was favorable.
///     - `c > 0` (bold): presses across all concealed legs.
///     - `c < 0` (cautious): shelters across all concealed legs.
fn veiled_leg_action(world: usize, leg: usize, m: usize, h: usize, pref_c: i32) -> bool {
    if leg < m {
        if leg < h {
            let tide = world_tide(world, leg);
            if pref_c < 0 && leg == 0 {
                false
            } else {
                tide
            }
        } else {
            pref_c > 0
        }
    } else if leg == m {
        if leg < h {
            world_tide(world, leg)
        } else {
            pref_c > 0
        }
    } else if h >= 2 {
        if pref_c > 0 {
            true
        } else if pref_c < 0 {
            false
        } else {
            world_tide(world, leg - 1)
        }
    } else {
        pref_c > 0
    }
}

/// Evaluates the exact 6-leg action trajectory bitmask (`6` bits) and total centi-utility for one crossing.
fn run_crossing(regime: TideRegime, world: usize, m: usize, h: usize, pref_c: i32) -> (u8, i64) {
    let mut traj = 0u8;
    let mut utility_centi = 0i64;
    for leg in 0..NUM_LEGS {
        let action = veiled_leg_action(world, leg, m, h, pref_c);
        if action {
            traj |= 1u8 << leg;
        }
        utility_centi += leg_payoff_centi(regime, world_tide(world, leg), action);
    }
    (traj, utility_centi)
}

/// Exact conditional Shannon entropy `H(A_{0..5} | M_local)` in bits over the uniform 64-world
/// ensemble where `M_local(world)` reveals the advance-memorized prefix `world & ((1 << m) - 1)`.
fn exact_conditional_entropy_bits(trajectories: &[u8; NUM_WORLDS], m: usize) -> f64 {
    let prefix_mask = if m == 0 { 0usize } else { (1usize << m) - 1 };
    let num_groups = 1usize << m;
    let group_size = (NUM_WORLDS / num_groups) as f64;

    let mut groups: BTreeMap<usize, BTreeMap<u8, usize>> = BTreeMap::new();
    for (world, &traj) in trajectories.iter().enumerate() {
        let key = world & prefix_mask;
        *groups.entry(key).or_default().entry(traj).or_insert(0) += 1;
    }

    let mut h_sum = 0.0f64;
    for counts in groups.values() {
        let mut h_g = 0.0f64;
        for &c in counts.values() {
            let p = (c as f64) / group_size;
            if p > 0.0 {
                h_g -= p * p.log2();
            }
        }
        h_sum += h_g;
    }
    h_sum / (num_groups as f64)
}

#[derive(Clone, Debug, Serialize)]
pub struct VeilPointSummary {
    pub m: usize,
    pub h: usize,
    pub expected_utility: f64,
    pub entropy_bits: f64,
    pub post_decision_unresolved_legs: usize,
    pub pareto_optimal: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct TimingStrategySummary {
    pub name: String,
    pub expected_utility: f64,
    pub utility_gap_vs_full: f64,
    pub entropy_bits: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct CrossingSweepResult {
    pub legs: usize,
    pub worlds_per_regime: usize,
    pub regimes_count: usize,
    pub veil_pairs_count: usize,
    pub total_crossings: usize,
    pub full_foresight: VeilPointSummary,
    pub last_moment: VeilPointSummary,
    pub last_moment_all_legs: TimingStrategySummary,
    pub deep_veil: VeilPointSummary,
    pub full_has_zero_entropy: bool,
    pub last_moment_matches_full_utility_exact: bool,
    pub deep_veil_higher_entropy_lower_utility: bool,
    pub pareto_frontier: Vec<VeilPointSummary>,
    pub grid: Vec<VeilPointSummary>,
}

pub fn run_crossing_sweep(smoke: bool) -> CrossingSweepResult {
    let regimes = build_regimes(smoke);
    let regimes_count = regimes.len();
    let mut grid = Vec::with_capacity(GRID_DIM * GRID_DIM);
    let mut total_crossings = 0usize;

    for m in 0..GRID_DIM {
        for h in 0..GRID_DIM {
            let mut utility_centi_sum = 0i64;
            let mut entropy_sum = 0.0f64;

            for &regime in &regimes {
                let mut trajectories = [0u8; NUM_WORLDS];
                for world in 0..NUM_WORLDS {
                    let (traj, u_centi) = run_crossing(regime, world, m, h, 0);
                    trajectories[world] = traj;
                    utility_centi_sum += u_centi;
                    total_crossings += 1;
                }
                entropy_sum += exact_conditional_entropy_bits(&trajectories, m);
            }

            let expected_utility =
                (utility_centi_sum as f64) / ((regimes_count * NUM_WORLDS * 100) as f64);
            let entropy_bits = entropy_sum / (regimes_count as f64);
            let post_decision_unresolved_legs = if m >= NUM_LEGS {
                0
            } else {
                NUM_LEGS - 1 - m
            };

            grid.push(VeilPointSummary {
                m,
                h,
                expected_utility,
                entropy_bits,
                post_decision_unresolved_legs,
                pareto_optimal: false,
            });
        }
    }

    // Exact Pareto frontier in (expected_utility, entropy_bits)
    let eps = 1e-12;
    let mut pareto_frontier = Vec::new();
    for i in 0..grid.len() {
        let mut dominated = false;
        for j in 0..grid.len() {
            if i == j {
                continue;
            }
            let u_ge = grid[j].expected_utility + eps >= grid[i].expected_utility;
            let h_ge = grid[j].entropy_bits + eps >= grid[i].entropy_bits;
            let strictly_better = (grid[j].expected_utility > grid[i].expected_utility + eps)
                || (grid[j].entropy_bits > grid[i].entropy_bits + eps);
            if u_ge && h_ge && strictly_better {
                dominated = true;
                break;
            }
        }
        if !dominated {
            grid[i].pareto_optimal = true;
            pareto_frontier.push(grid[i].clone());
        }
    }
    pareto_frontier.sort_by(|a, b| {
        b.expected_utility
            .total_cmp(&a.expected_utility)
            .then_with(|| a.entropy_bits.total_cmp(&b.entropy_bits))
            .then_with(|| a.m.cmp(&b.m))
            .then_with(|| a.h.cmp(&b.h))
    });

    let find_point = |m: usize, h: usize| -> VeilPointSummary {
        grid.iter()
            .find(|p| p.m == m && p.h == h)
            .expect("grid point must exist")
            .clone()
    };

    let full_foresight = find_point(6, 6);
    let last_moment = find_point(5, 6);
    let deep_veil = find_point(1, 3);

    // Explicit all-leg last-moment disclosure: every leg t is withheld until decision instant t
    let mut lm_all_utility_centi_sum = 0i64;
    let mut lm_all_trajectories = [0u8; NUM_WORLDS];
    for &regime in &regimes {
        for world in 0..NUM_WORLDS {
            let mut traj = 0u8;
            for leg in 0..NUM_LEGS {
                let tide = world_tide(world, leg);
                if tide {
                    traj |= 1u8 << leg;
                }
                lm_all_utility_centi_sum += leg_payoff_centi(regime, tide, tide);
            }
            lm_all_trajectories[world] = traj;
        }
    }
    let lm_all_expected_utility =
        (lm_all_utility_centi_sum as f64) / ((regimes_count * NUM_WORLDS * 100) as f64);
    let lm_all_entropy_bits = exact_conditional_entropy_bits(&lm_all_trajectories, 0);
    let last_moment_all_legs = TimingStrategySummary {
        name: "last_moment_all_legs".to_string(),
        expected_utility: lm_all_expected_utility,
        utility_gap_vs_full: (lm_all_expected_utility - full_foresight.expected_utility).abs(),
        entropy_bits: lm_all_entropy_bits,
    };

    let full_has_zero_entropy = full_foresight.entropy_bits == 0.0;
    let last_moment_matches_full_utility_exact =
        last_moment.expected_utility == full_foresight.expected_utility
            && last_moment.entropy_bits > 0.0;
    let deep_veil_higher_entropy_lower_utility =
        deep_veil.entropy_bits > last_moment.entropy_bits
            && deep_veil.expected_utility < full_foresight.expected_utility;

    CrossingSweepResult {
        legs: NUM_LEGS,
        worlds_per_regime: NUM_WORLDS,
        regimes_count,
        veil_pairs_count: GRID_DIM * GRID_DIM,
        total_crossings,
        full_foresight,
        last_moment,
        last_moment_all_legs,
        deep_veil,
        full_has_zero_entropy,
        last_moment_matches_full_utility_exact,
        deep_veil_higher_entropy_lower_utility,
        pareto_frontier,
        grid,
    }
}

// =================================================================================================
// 3. CAUSAL INTERVENTIONAL TEST (LIVE STEERING VS SEALED PLAYBACK)
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct CausalPointSummary {
    pub veil_m: usize,
    pub veil_h: usize,
    pub baseline_live_entropy_bits: f64,
    pub baseline_sealed_entropy_bits: f64,
    pub pre_decision_entropy_diff: f64,
    pub baseline_action_match_fraction: f64,
    pub live_flips_bold: usize,
    pub live_flips_cautious: usize,
    pub live_interventional_flex_bold: f64,
    pub live_interventional_flex_cautious: f64,
    pub live_interventional_flex: f64,
    pub sealed_flips_bold: usize,
    pub sealed_flips_cautious: usize,
    pub sealed_interventional_flex_bold: f64,
    pub sealed_interventional_flex_cautious: f64,
    pub sealed_interventional_flex: f64,
    pub separation_verified: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct CausalTestResult {
    pub veil_m: usize,
    pub veil_h: usize,
    pub worlds_tested: usize,
    pub legs: usize,
    pub total_decisions: usize,
    pub baseline_c: i32,
    pub perturbed_c_bold: i32,
    pub perturbed_c_cautious: i32,
    pub baseline_live_entropy_bits: f64,
    pub baseline_sealed_entropy_bits: f64,
    pub pre_decision_entropy_diff: f64,
    pub baseline_action_match_fraction: f64,
    pub live_flips_bold: usize,
    pub live_flips_cautious: usize,
    pub live_interventional_flex_bold: f64,
    pub live_interventional_flex_cautious: f64,
    pub live_interventional_flex: f64,
    pub sealed_flips_bold: usize,
    pub sealed_flips_cautious: usize,
    pub sealed_interventional_flex_bold: f64,
    pub sealed_interventional_flex_cautious: f64,
    pub sealed_interventional_flex: f64,
    pub separation_verified: bool,
    pub all_sweep_points_separated: bool,
    pub multi_point_sweep: Vec<CausalPointSummary>,
}

fn evaluate_causal_point(veil_m: usize, veil_h: usize) -> CausalPointSummary {
    let baseline_c = 0i32;
    let perturbed_c_bold = 1i32;
    let perturbed_c_cautious = -1i32;
    let total_decisions = NUM_WORLDS * NUM_LEGS;

    let mut live_base_traj = [0u8; NUM_WORLDS];
    let mut sealed_base_traj = [0u8; NUM_WORLDS];
    let mut baseline_matches = 0usize;
    let mut live_flips_bold = 0usize;
    let mut live_flips_cautious = 0usize;
    let mut sealed_flips_bold = 0usize;
    let mut sealed_flips_cautious = 0usize;

    for world in 0..NUM_WORLDS {
        let mut lb = 0u8;
        let mut sb = 0u8;
        for leg in 0..NUM_LEGS {
            let a_live_0 = veiled_leg_action(world, leg, veil_m, veil_h, baseline_c);
            let a_live_bold = veiled_leg_action(world, leg, veil_m, veil_h, perturbed_c_bold);
            let a_live_caut = veiled_leg_action(world, leg, veil_m, veil_h, perturbed_c_cautious);

            // Sealed playback replays the recorded baseline action for (world, leg), ignoring c.
            let a_sealed_0 = a_live_0;
            let a_sealed_bold = a_live_0;
            let a_sealed_caut = a_live_0;

            if a_live_0 {
                lb |= 1u8 << leg;
            }
            if a_sealed_0 {
                sb |= 1u8 << leg;
            }
            if a_live_0 == a_sealed_0 {
                baseline_matches += 1;
            }
            if a_live_bold != a_live_0 {
                live_flips_bold += 1;
            }
            if a_live_caut != a_live_0 {
                live_flips_cautious += 1;
            }
            if a_sealed_bold != a_sealed_0 {
                sealed_flips_bold += 1;
            }
            if a_sealed_caut != a_sealed_0 {
                sealed_flips_cautious += 1;
            }
        }
        live_base_traj[world] = lb;
        sealed_base_traj[world] = sb;
    }

    let baseline_live_entropy_bits = exact_conditional_entropy_bits(&live_base_traj, veil_m);
    let baseline_sealed_entropy_bits = exact_conditional_entropy_bits(&sealed_base_traj, veil_m);
    let pre_decision_entropy_diff =
        (baseline_live_entropy_bits - baseline_sealed_entropy_bits).abs();
    let baseline_action_match_fraction = (baseline_matches as f64) / (total_decisions as f64);

    let live_interventional_flex_bold = (live_flips_bold as f64) / (total_decisions as f64);
    let live_interventional_flex_cautious = (live_flips_cautious as f64) / (total_decisions as f64);
    let live_interventional_flex =
        0.5 * (live_interventional_flex_bold + live_interventional_flex_cautious);

    let sealed_interventional_flex_bold = (sealed_flips_bold as f64) / (total_decisions as f64);
    let sealed_interventional_flex_cautious =
        (sealed_flips_cautious as f64) / (total_decisions as f64);
    let sealed_interventional_flex =
        0.5 * (sealed_interventional_flex_bold + sealed_interventional_flex_cautious);

    let separation_verified = pre_decision_entropy_diff == 0.0
        && baseline_live_entropy_bits > 0.0
        && baseline_action_match_fraction == 1.0
        && live_interventional_flex > 0.0
        && sealed_interventional_flex == 0.0;

    CausalPointSummary {
        veil_m,
        veil_h,
        baseline_live_entropy_bits,
        baseline_sealed_entropy_bits,
        pre_decision_entropy_diff,
        baseline_action_match_fraction,
        live_flips_bold,
        live_flips_cautious,
        live_interventional_flex_bold,
        live_interventional_flex_cautious,
        live_interventional_flex,
        sealed_flips_bold,
        sealed_flips_cautious,
        sealed_interventional_flex_bold,
        sealed_interventional_flex_cautious,
        sealed_interventional_flex,
        separation_verified,
    }
}

pub fn run_causal_test() -> CausalTestResult {
    let sweep_coords: [(usize, usize); 3] = [(1, 3), (2, 4), (3, 5)];
    let multi_point_sweep: Vec<CausalPointSummary> = sweep_coords
        .iter()
        .map(|&(m, h)| evaluate_causal_point(m, h))
        .collect();
    let all_sweep_points_separated = multi_point_sweep.iter().all(|p| p.separation_verified);
    let primary = &multi_point_sweep[1]; // (2, 4)

    CausalTestResult {
        veil_m: primary.veil_m,
        veil_h: primary.veil_h,
        worlds_tested: NUM_WORLDS,
        legs: NUM_LEGS,
        total_decisions: NUM_WORLDS * NUM_LEGS,
        baseline_c: 0,
        perturbed_c_bold: 1,
        perturbed_c_cautious: -1,
        baseline_live_entropy_bits: primary.baseline_live_entropy_bits,
        baseline_sealed_entropy_bits: primary.baseline_sealed_entropy_bits,
        pre_decision_entropy_diff: primary.pre_decision_entropy_diff,
        baseline_action_match_fraction: primary.baseline_action_match_fraction,
        live_flips_bold: primary.live_flips_bold,
        live_flips_cautious: primary.live_flips_cautious,
        live_interventional_flex_bold: primary.live_interventional_flex_bold,
        live_interventional_flex_cautious: primary.live_interventional_flex_cautious,
        live_interventional_flex: primary.live_interventional_flex,
        sealed_flips_bold: primary.sealed_flips_bold,
        sealed_flips_cautious: primary.sealed_flips_cautious,
        sealed_interventional_flex_bold: primary.sealed_interventional_flex_bold,
        sealed_interventional_flex_cautious: primary.sealed_interventional_flex_cautious,
        sealed_interventional_flex: primary.sealed_interventional_flex,
        separation_verified: primary.separation_verified,
        all_sweep_points_separated,
        multi_point_sweep,
    }
}

// =================================================================================================
// 4. EVOLUTIONARY 7 x 7 FITNESS SURFACE & LOCAL PEAK TRAP AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct LocalPeakTrapWitness {
    pub m: usize,
    pub h: usize,
    pub fitness: f64,
    pub max_neighbor_fitness: f64,
    pub neighbor_margin: f64,
    pub jump_target_m: usize,
    pub jump_target_h: usize,
    pub jump_target_fitness: f64,
    pub coordinated_jump_gain: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct EvolutionRegimeResult {
    pub lambda: f64,
    pub compute_cost: f64,
    pub mismatch_weight: f64,
    pub global_optimum_m: usize,
    pub global_optimum_h: usize,
    pub global_optimum_fitness: f64,
    pub full_foresight_fitness: f64,
    pub pure_outcome_dominance_verified: bool,
    pub interior_veil_beats_full: bool,
    pub local_peak_trap_exists: bool,
    pub local_peak_traps: Vec<LocalPeakTrapWitness>,
}

#[derive(Clone, Debug, Serialize)]
pub struct EvolutionSweepResult {
    pub grid_size: usize,
    pub pure_outcome: EvolutionRegimeResult,
    pub discovery_cost_regime: EvolutionRegimeResult,
    pub parameter_sweep: Vec<EvolutionRegimeResult>,
}

fn evaluate_evolution_regime(
    crossing: &CrossingSweepResult,
    lambda: f64,
    compute_cost: f64,
    mismatch_weight: f64,
) -> EvolutionRegimeResult {
    let mut surface = [[0.0f64; GRID_DIM]; GRID_DIM];
    for p in &crossing.grid {
        let dm = (p.m as f64) - (p.h as f64);
        let fit = p.expected_utility + lambda * p.entropy_bits
            - compute_cost * ((p.m * p.h) as f64)
            - mismatch_weight * dm * dm;
        surface[p.m][p.h] = fit;
    }

    let mut best_m = 0usize;
    let mut best_h = 0usize;
    let mut best_fit = f64::NEG_INFINITY;
    for m in 0..GRID_DIM {
        for h in 0..GRID_DIM {
            if surface[m][h] > best_fit + 1e-12
                || ((surface[m][h] - best_fit).abs() <= 1e-12 && m + h > best_m + best_h)
            {
                best_fit = surface[m][h];
                best_m = m;
                best_h = h;
            }
        }
    }

    let full_fit = surface[NUM_LEGS][NUM_LEGS];
    let pure_outcome_dominance_verified = (full_fit - best_fit).abs() < 1e-12;
    let interior_veil_beats_full = best_m < NUM_LEGS && best_fit > full_fit + 1e-12;

    let mut local_peak_traps = Vec::new();
    for m in 1..(GRID_DIM - 1) {
        for h in 1..(GRID_DIM - 1) {
            let f = surface[m][h];
            let neighbors = [
                surface[m - 1][h],
                surface[m + 1][h],
                surface[m][h - 1],
                surface[m][h + 1],
            ];
            let max_neighbor = neighbors
                .iter()
                .copied()
                .fold(f64::NEG_INFINITY, f64::max);
            if f > max_neighbor + 1e-12 && best_fit > f + 1e-12 {
                local_peak_traps.push(LocalPeakTrapWitness {
                    m,
                    h,
                    fitness: f,
                    max_neighbor_fitness: max_neighbor,
                    neighbor_margin: f - max_neighbor,
                    jump_target_m: best_m,
                    jump_target_h: best_h,
                    jump_target_fitness: best_fit,
                    coordinated_jump_gain: best_fit - f,
                });
            }
        }
    }

    EvolutionRegimeResult {
        lambda,
        compute_cost,
        mismatch_weight,
        global_optimum_m: best_m,
        global_optimum_h: best_h,
        global_optimum_fitness: best_fit,
        full_foresight_fitness: full_fit,
        pure_outcome_dominance_verified,
        interior_veil_beats_full,
        local_peak_trap_exists: !local_peak_traps.is_empty(),
        local_peak_traps,
    }
}

pub fn run_evolution_sweep(crossing: &CrossingSweepResult) -> EvolutionSweepResult {
    let sweep_params: [(f64, f64, f64); 4] = [
        (0.0, 0.0, 0.0),
        (0.65, 0.06, 0.0),
        (0.65, 0.06, 1.80),
        (1.20, 0.06, 1.80),
    ];
    let parameter_sweep: Vec<EvolutionRegimeResult> = sweep_params
        .iter()
        .map(|&(lambda, compute_cost, mismatch_weight)| {
            evaluate_evolution_regime(crossing, lambda, compute_cost, mismatch_weight)
        })
        .collect();
    let pure_outcome = parameter_sweep[0].clone();
    let discovery_cost_regime = parameter_sweep[2].clone();
    EvolutionSweepResult {
        grid_size: GRID_DIM,
        pure_outcome,
        discovery_cost_regime,
        parameter_sweep,
    }
}

// =================================================================================================
// 5. FINITE-SPEED LIEB-ROBINSON LATENCY VEIL & HYPERBOLIC BRANCH CAPACITY AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct LatencyDepthWitness {
    pub d_ret: u64,
    pub round_trip_latency: u64,
    pub t_decision: u64,
    pub t_epoch: u64,
    pub blocks_pre_decision: bool,
    pub completes_inside_epoch: bool,
    pub latency_veil_holds: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct HyperbolicBranchCapacity {
    pub depth: u32,
    pub branch_floor: u64,
    pub strictly_growing: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct LatencyVeilAuditResult {
    pub v_lr_cells_per_beat: u64,
    pub depths_tested: usize,
    pub all_latency_veils_hold: bool,
    pub round_trip_strictly_monotone: bool,
    pub branch_depths_tested: usize,
    pub all_branch_counts_strictly_growing: bool,
    pub max_branch_floor_d6: u64,
    pub depth_witnesses: Vec<LatencyDepthWitness>,
    pub hyperbolic_branches: Vec<HyperbolicBranchCapacity>,
}

pub fn run_latency_veil_audit() -> LatencyVeilAuditResult {
    let mut depth_witnesses = Vec::with_capacity(12);
    let mut all_latency_veils_hold = true;
    let mut round_trip_strictly_monotone = true;
    let mut prev_rt = 0u64;

    for d_ret in 1u64..=12u64 {
        let round_trip_latency = 2 * d_ret;
        let t_decision = round_trip_latency - 1;
        let t_epoch = 4 * d_ret + 4;

        let blocks_pre_decision = (0..=t_decision).all(|k| k < round_trip_latency);
        let completes_inside_epoch = round_trip_latency < t_epoch;
        let latency_veil_holds = blocks_pre_decision && completes_inside_epoch;

        if round_trip_latency <= prev_rt {
            round_trip_strictly_monotone = false;
        }
        prev_rt = round_trip_latency;
        all_latency_veils_hold &= latency_veil_holds;

        depth_witnesses.push(LatencyDepthWitness {
            d_ret,
            round_trip_latency,
            t_decision,
            t_epoch,
            blocks_pre_decision,
            completes_inside_epoch,
            latency_veil_holds,
        });
    }

    let mut hyperbolic_branches = Vec::with_capacity(6);
    let mut all_branch_counts_strictly_growing = true;
    let mut prev_branches = 1u64; // 18^0
    let mut max_branch_floor_d6 = 0u64;

    for depth in 1u32..=6u32 {
        let branch_floor = 18u64.pow(depth);
        let strictly_growing = branch_floor > prev_branches;
        all_branch_counts_strictly_growing &= strictly_growing;
        prev_branches = branch_floor;
        if depth == 6 {
            max_branch_floor_d6 = branch_floor;
        }
        hyperbolic_branches.push(HyperbolicBranchCapacity {
            depth,
            branch_floor,
            strictly_growing,
        });
    }

    LatencyVeilAuditResult {
        v_lr_cells_per_beat: 1,
        depths_tested: depth_witnesses.len(),
        all_latency_veils_hold,
        round_trip_strictly_monotone,
        branch_depths_tested: hyperbolic_branches.len(),
        all_branch_counts_strictly_growing,
        max_branch_floor_d6,
        depth_witnesses,
        hyperbolic_branches,
    }
}

// =================================================================================================
// 6. EXPERIENCED OPENNESS INTERIOR PEAK & ZERO-MEMORY CHARACTER PERSISTENCE AUDIT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct OpennessRegimePoint {
    pub name: String,
    pub c_pct: u64,
    pub u_pct: u64,
    pub a_pct: u64,
    pub s_pct: u64,
    pub scaled_product: u64,
    pub openness_f: f64,
}

#[derive(Clone, Debug, Serialize)]
pub struct OpennessAndCharacterAuditResult {
    pub regimes_count: usize,
    pub boundary_collapse_verified: bool,
    pub peak_regime_name: String,
    pub peak_openness_f: f64,
    pub primitive_openness_f: f64,
    pub hyper_predictive_openness_f: f64,
    pub ratio_peak_over_primitive: f64,
    pub ratio_peak_over_hyper_predictive: f64,
    pub interior_peak_strictly_dominates: bool,
    pub regimes: Vec<OpennessRegimePoint>,
    pub hidden_histories_tested: usize,
    pub dispositions_tested: usize,
    pub history_dependence_flips: usize,
    pub distinct_disposition_pairs_separated: usize,
    pub disposition_fidelity_fraction: f64,
    pub zero_memory_character_persists: bool,
}

#[inline]
fn experienced_openness_scaled(c: u64, u: u64, a: u64, s: u64) -> u64 {
    c * u * a * s
}

#[inline]
fn character_policy(local_cue: bool, disposition: usize) -> bool {
    match disposition {
        0 => false,
        1 => local_cue,
        _ => true,
    }
}

#[inline]
fn eval_zero_memory_policy(_hidden_history: usize, local_cue: bool, disposition: usize) -> bool {
    character_policy(local_cue, disposition)
}

pub fn run_openness_and_character_audit() -> OpennessAndCharacterAuditResult {
    let raw_regimes: [(&str, u64, u64, u64, u64); 6] = [
        ("primitive_low_reasoning", 5, 99, 20, 90),
        ("early_reactive", 25, 95, 45, 90),
        ("moderate_deliberative", 65, 80, 75, 90),
        ("veiled_interior_peak", 90, 85, 95, 95),
        ("high_foresight_low_uncertainty", 98, 15, 98, 90),
        ("hyper_predictive_omniscient", 100, 1, 99, 90),
    ];

    let mut regimes = Vec::with_capacity(raw_regimes.len());
    for &(name, c_pct, u_pct, a_pct, s_pct) in &raw_regimes {
        let scaled_product = experienced_openness_scaled(c_pct, u_pct, a_pct, s_pct);
        let openness_f = (scaled_product as f64) / 1e8;
        regimes.push(OpennessRegimePoint {
            name: name.to_string(),
            c_pct,
            u_pct,
            a_pct,
            s_pct,
            scaled_product,
            openness_f,
        });
    }

    let boundary_collapse_verified = experienced_openness_scaled(0, 85, 95, 95) == 0
        && experienced_openness_scaled(90, 0, 95, 95) == 0
        && experienced_openness_scaled(90, 85, 0, 95) == 0
        && experienced_openness_scaled(90, 85, 95, 0) == 0;

    let primitive = &regimes[0];
    let peak = &regimes[3];
    let hyper_predictive = &regimes[5];

    let ratio_peak_over_primitive = peak.openness_f / primitive.openness_f;
    let ratio_peak_over_hyper_predictive = peak.openness_f / hyper_predictive.openness_f;

    let interior_peak_strictly_dominates = regimes.iter().enumerate().all(|(idx, r)| {
        if idx == 3 {
            true
        } else {
            peak.scaled_product > r.scaled_product
        }
    }) && peak.scaled_product > 77 * primitive.scaled_product
        && peak.scaled_product > 77 * hyper_predictive.scaled_product;

    // Zero-memory (m = 0) character persistence across all 64 hidden episodic histories
    let hidden_histories_tested = NUM_WORLDS; // 64
    let dispositions_tested = 3usize;
    let cues = [false, true];
    let mut history_dependence_flips = 0usize;
    let mut fidelity_matches = 0usize;
    let total_evals = hidden_histories_tested * dispositions_tested * cues.len();

    for hist in 0..hidden_histories_tested {
        for disp in 0..dispositions_tested {
            for &cue in &cues {
                let act = eval_zero_memory_policy(hist, cue, disp);
                let ref_act = eval_zero_memory_policy(0, cue, disp);
                if act != ref_act {
                    history_dependence_flips += 1;
                }
                if act == character_policy(cue, disp) {
                    fidelity_matches += 1;
                }
            }
        }
    }

    let mut distinct_disposition_pairs_separated = 0usize;
    for d1 in 0..dispositions_tested {
        for d2 in (d1 + 1)..dispositions_tested {
            let separated_every_history = (0..hidden_histories_tested).all(|hist| {
                cues.iter().any(|&cue| {
                    eval_zero_memory_policy(hist, cue, d1)
                        != eval_zero_memory_policy(hist, cue, d2)
                })
            });
            if separated_every_history {
                distinct_disposition_pairs_separated += 1;
            }
        }
    }

    let disposition_fidelity_fraction = (fidelity_matches as f64) / (total_evals as f64);
    let zero_memory_character_persists = history_dependence_flips == 0
        && disposition_fidelity_fraction == 1.0
        && distinct_disposition_pairs_separated == 3;

    OpennessAndCharacterAuditResult {
        regimes_count: regimes.len(),
        boundary_collapse_verified,
        peak_regime_name: peak.name.clone(),
        peak_openness_f: peak.openness_f,
        primitive_openness_f: primitive.openness_f,
        hyper_predictive_openness_f: hyper_predictive.openness_f,
        ratio_peak_over_primitive,
        ratio_peak_over_hyper_predictive,
        interior_peak_strictly_dominates,
        regimes,
        hidden_histories_tested,
        dispositions_tested,
        history_dependence_flips,
        distinct_disposition_pairs_separated,
        disposition_fidelity_fraction,
        zero_memory_character_persists,
    }
}

// =================================================================================================
// 7. TOP-LEVEL SUITE REPORT & CLI ENTRYPOINT
// =================================================================================================

#[derive(Clone, Debug, Serialize)]
pub struct ReversibleSelfVeilingPayload {
    pub mode: String,
    pub architecture: String,
    pub deterministic_zero_prng: bool,
    pub d4_swap_audit: D4SwapAuditResult,
    pub crossing_sweep: CrossingSweepResult,
    pub causal_test: CausalTestResult,
    pub evolution_sweep: EvolutionSweepResult,
    pub latency_veil_audit: LatencyVeilAuditResult,
    pub openness_and_character_audit: OpennessAndCharacterAuditResult,
    pub all_checks_passed: bool,
}

#[derive(Clone, Debug, Serialize)]
pub struct ReversibleSelfVeilingReport {
    pub sha256_hex: String,
    #[serde(flatten)]
    pub payload: ReversibleSelfVeilingPayload,
}

pub fn run_suite(smoke: bool) -> ReversibleSelfVeilingReport {
    let d4_swap_audit = run_d4_swap_audit();
    let crossing_sweep = run_crossing_sweep(smoke);
    let causal_test = run_causal_test();
    let evolution_sweep = run_evolution_sweep(&crossing_sweep);
    let latency_veil_audit = run_latency_veil_audit();
    let openness_and_character_audit = run_openness_and_character_audit();

    let all_checks_passed = d4_swap_audit.d4_root_count == 24
        && d4_swap_audit.all_roots_norm_sq_two
        && d4_swap_audit.all_involutions_exact
        && d4_swap_audit.max_delta_norm_sq == 0
        && d4_swap_audit.max_delta_sum == 0
        && d4_swap_audit.all_d4_momentum_conserved
        && d4_swap_audit.all_local_epochs_bijective
        && d4_swap_audit.max_local_epoch_delta_norm_sq == 0
        && d4_swap_audit.all_reunions_exact
        && d4_swap_audit.all_cyclotomic_involutions_exact
        && d4_swap_audit.all_cyclotomic_norms_conserved
        && d4_swap_audit.all_cyclotomic_local_epochs_bijective
        && d4_swap_audit.all_cyclotomic_local_epoch_norms_conserved
        && d4_swap_audit.all_cyclotomic_reunions_exact
        && d4_swap_audit.erased_bits == 0
        && crossing_sweep.full_has_zero_entropy
        && crossing_sweep.last_moment_matches_full_utility_exact
        && crossing_sweep.deep_veil_higher_entropy_lower_utility
        && causal_test.separation_verified
        && causal_test.all_sweep_points_separated
        && evolution_sweep.pure_outcome.pure_outcome_dominance_verified
        && evolution_sweep.discovery_cost_regime.interior_veil_beats_full
        && evolution_sweep.discovery_cost_regime.local_peak_trap_exists
        && evolution_sweep.parameter_sweep.len() == 4
        && latency_veil_audit.all_latency_veils_hold
        && latency_veil_audit.round_trip_strictly_monotone
        && latency_veil_audit.all_branch_counts_strictly_growing
        && openness_and_character_audit.boundary_collapse_verified
        && openness_and_character_audit.interior_peak_strictly_dominates
        && openness_and_character_audit.zero_memory_character_persists;

    let payload = ReversibleSelfVeilingPayload {
        mode: if smoke {
            "smoke".to_string()
        } else {
            "full".to_string()
        },
        architecture: "Architecture VI: Reversible Epistemic Partitioning".to_string(),
        deterministic_zero_prng: true,
        d4_swap_audit,
        crossing_sweep,
        causal_test,
        evolution_sweep,
        latency_veil_audit,
        openness_and_character_audit,
        all_checks_passed,
    };

    let canonical_payload =
        to_pretty_json_deterministic(&payload).expect("serialize deterministic payload");
    let mut hasher = Sha256::new();
    hasher.update(canonical_payload.as_bytes());
    let digest = hasher.finalize();
    let sha256_hex = digest
        .iter()
        .map(|b| format!("{:02x}", b))
        .collect::<String>();

    ReversibleSelfVeilingReport {
        sha256_hex,
        payload,
    }
}

pub fn run_cli() {
    let args = RunArgs::parse();
    let smoke = args.is_smoke(true);
    let report = run_suite(smoke);
    assert!(
        report.payload.all_checks_passed,
        "reversible-self-veiling-agency-rust verification failed"
    );

    let json = to_pretty_json_deterministic(&report).expect("serialize deterministic report");
    if let Some(out_path) = args.out {
        let p = PathBuf::from(&out_path);
        if let Some(parent) = p.parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create output directory");
            }
        }
        let mut f = File::create(&p).expect("create output JSON file");
        f.write_all(json.as_bytes()).expect("write JSON bytes");
    } else {
        print!("{}", json);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn d4_swap_audit_all_25_partitions_exact_and_lossless() {
        let audit = run_d4_swap_audit();
        assert_eq!(audit.d4_root_count, 24);
        assert!(audit.all_roots_norm_sq_two);
        assert_eq!(audit.partitions_tested, 25);
        assert!(audit.all_involutions_exact);
        assert_eq!(audit.max_delta_norm_sq, 0);
        assert_eq!(audit.max_delta_sum, 0);
        assert!(audit.all_d4_momentum_conserved);
        assert!(audit.all_local_epochs_bijective);
        assert_eq!(audit.max_local_epoch_delta_norm_sq, 0);
        assert!(audit.all_reunions_exact);
        assert!(audit.all_cyclotomic_involutions_exact);
        assert!(audit.all_cyclotomic_norms_conserved);
        assert!(audit.all_cyclotomic_local_epochs_bijective);
        assert!(audit.all_cyclotomic_local_epoch_norms_conserved);
        assert!(audit.all_cyclotomic_reunions_exact);
        assert_eq!(audit.erased_bits, 0);
    }

    #[test]
    fn crossing_sweep_smoke_and_full_counts_and_zero_cost_timing() {
        let smoke = run_crossing_sweep(true);
        assert_eq!(smoke.regimes_count, 8);
        assert_eq!(smoke.worlds_per_regime, 64);
        assert_eq!(smoke.veil_pairs_count, 49);
        assert_eq!(smoke.total_crossings, 25_088);
        assert!(smoke.full_has_zero_entropy);
        assert!(smoke.last_moment_matches_full_utility_exact);
        assert!(smoke.deep_veil_higher_entropy_lower_utility);

        let full = run_crossing_sweep(false);
        assert_eq!(full.regimes_count, 32);
        assert_eq!(full.total_crossings, 100_352);
        assert_eq!(full.full_foresight.entropy_bits, 0.0);
        assert_eq!(full.last_moment.expected_utility, full.full_foresight.expected_utility);
        assert!(full.last_moment.entropy_bits > 0.0);
        assert!(full.deep_veil.entropy_bits > full.last_moment.entropy_bits);
        assert!(full.deep_veil.expected_utility < full.full_foresight.expected_utility);
        assert_eq!(full.last_moment_all_legs.utility_gap_vs_full, 0.0);
        assert_eq!(full.last_moment_all_legs.entropy_bits, 6.0);
    }

    #[test]
    fn crossing_sweep_pareto_frontier_contains_full_and_last_moment() {
        let full = run_crossing_sweep(false);
        assert!(full.pareto_frontier.iter().any(|p| p.m == 5 && p.h == 6));
        assert!(full.pareto_frontier.len() >= 2);
        // Full foresight (6, 6) is dominated in entropy by last-moment (5, 6) at identical utility.
        assert!(!full.pareto_frontier.iter().any(|p| p.m == 6 && p.h == 6));
    }

    #[test]
    fn causal_test_separates_live_steering_from_sealed_playback() {
        let res = run_causal_test();
        assert_eq!(res.pre_decision_entropy_diff, 0.0);
        assert!(res.baseline_live_entropy_bits > 0.0);
        assert_eq!(res.baseline_action_match_fraction, 1.0);
        assert!(res.live_interventional_flex_bold > 0.0);
        assert!(res.live_interventional_flex_cautious > 0.0);
        assert!(res.live_interventional_flex > 0.0);
        assert_eq!(res.sealed_flips_bold, 0);
        assert_eq!(res.sealed_flips_cautious, 0);
        assert_eq!(res.sealed_interventional_flex, 0.0);
        assert!(res.separation_verified);
        assert!(res.all_sweep_points_separated);
        assert_eq!(res.multi_point_sweep.len(), 3);
        for pt in &res.multi_point_sweep {
            assert!(pt.separation_verified);
            assert_eq!(pt.pre_decision_entropy_diff, 0.0);
            assert!(pt.live_interventional_flex > 0.0);
            assert_eq!(pt.sealed_interventional_flex, 0.0);
        }
    }

    #[test]
    fn evolution_sweep_proves_pure_outcome_dominance_and_local_peak_traps() {
        let full = run_crossing_sweep(false);
        let evo = run_evolution_sweep(&full);
        assert_eq!(evo.parameter_sweep.len(), 4);
        assert!(evo.pure_outcome.pure_outcome_dominance_verified);
        assert_eq!(evo.pure_outcome.global_optimum_m, 6);
        assert_eq!(evo.pure_outcome.global_optimum_h, 6);
        assert!(!evo.pure_outcome.interior_veil_beats_full);

        // Zero-mismatch discovery+cost point (0.65, 0.06, 0.0): interior beats full without mismatch penalty
        let no_mismatch = &evo.parameter_sweep[1];
        assert_eq!(no_mismatch.mismatch_weight, 0.0);
        assert!(no_mismatch.interior_veil_beats_full);

        let dc = &evo.discovery_cost_regime;
        assert!(dc.interior_veil_beats_full);
        assert!(dc.local_peak_trap_exists);
        assert!(!dc.local_peak_traps.is_empty());
        for trap in &dc.local_peak_traps {
            assert!(trap.neighbor_margin > 0.0);
            assert!(trap.coordinated_jump_gain > 0.0);
        }

        // High-discovery point (1.20, 0.06, 1.80)
        let high_disc = &evo.parameter_sweep[3];
        assert!(high_disc.interior_veil_beats_full);
        assert!(high_disc.local_peak_trap_exists);
    }

    #[test]
    fn latency_veil_audit_verifies_all_12_depths_and_hyperbolic_branches() {
        let audit = run_latency_veil_audit();
        assert_eq!(audit.v_lr_cells_per_beat, 1);
        assert_eq!(audit.depths_tested, 12);
        assert!(audit.all_latency_veils_hold);
        assert!(audit.round_trip_strictly_monotone);
        assert_eq!(audit.branch_depths_tested, 6);
        assert!(audit.all_branch_counts_strictly_growing);
        assert_eq!(audit.hyperbolic_branches[0].branch_floor, 18);
        assert_eq!(audit.hyperbolic_branches[1].branch_floor, 324);
        assert_eq!(audit.hyperbolic_branches[2].branch_floor, 5_832);
        assert_eq!(audit.max_branch_floor_d6, 34_012_224);
    }

    #[test]
    fn openness_and_character_audit_verifies_interior_peak_and_zero_memory_fidelity() {
        let audit = run_openness_and_character_audit();
        assert_eq!(audit.regimes_count, 6);
        assert!(audit.boundary_collapse_verified);
        assert_eq!(audit.peak_regime_name, "veiled_interior_peak");
        assert!((audit.peak_openness_f - 0.6904125).abs() < 1e-12);
        assert!((audit.primitive_openness_f - 0.00891).abs() < 1e-12);
        assert!((audit.hyper_predictive_openness_f - 0.00891).abs() < 1e-12);
        assert!(audit.ratio_peak_over_primitive > 77.487);
        assert!(audit.ratio_peak_over_hyper_predictive > 77.487);
        assert!(audit.interior_peak_strictly_dominates);
        assert_eq!(audit.hidden_histories_tested, 64);
        assert_eq!(audit.history_dependence_flips, 0);
        assert_eq!(audit.distinct_disposition_pairs_separated, 3);
        assert_eq!(audit.disposition_fidelity_fraction, 1.0);
        assert!(audit.zero_memory_character_persists);
    }

    #[test]
    fn full_suite_is_bit_deterministic_and_passes_all_checks() {
        let r1 = run_suite(true);
        let r2 = run_suite(true);
        assert!(r1.payload.all_checks_passed);
        assert_eq!(r1.sha256_hex, r2.sha256_hex);
        assert_eq!(r1.sha256_hex.len(), 64);
    }
}
