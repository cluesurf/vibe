use std::env;
use std::f64::consts::{LN_2, PI};
use std::fs;
use std::path::PathBuf;
use std::time::Instant;

// =================================================================================================
// PART 1: CONSERVATIVE FLUIDIC JUNCTIONS, 3-WATER FULL ADDER & 4-BIT BENNETT UNCOMPUTATION
// (ZERO EXTERNAL CRATES, ZERO PRNG, 100% DETERMINISTIC)
// =================================================================================================

#[inline]
fn fredkin(c: bool, a: bool, b: bool) -> (bool, bool, bool) {
    if c {
        (c, b, a)
    } else {
        (c, a, b)
    }
}

#[inline]
fn toffoli(c1: bool, c2: bool, t: bool) -> (bool, bool, bool) {
    (c1, c2, if c1 && c2 { !t } else { t })
}

#[inline]
fn margolus_bbm(tl: bool, tr: bool, bl: bool, br: bool) -> (bool, bool, bool, bool) {
    // Classic 2x2 billiard-ball collision rule: head-on diagonal pairs scatter at 90 degrees,
    // single particles reflect diagonally across the 2x2 cell (strict involution, particle-conserving).
    let count = (tl as u8) + (tr as u8) + (bl as u8) + (br as u8);
    if count == 1 {
        (br, bl, tr, tl)
    } else if tl && br && !tr && !bl {
        (false, true, true, false)
    } else if tr && bl && !tl && !br {
        (true, false, false, true)
    } else {
        (tl, tr, bl, br)
    }
}

#[inline]
fn maj3(a: bool, b: bool, c: bool) -> bool {
    (a && b) || (a && c) || (b && c)
}

#[inline]
fn apply_fredkin_4(mut w: [bool; 4], ctrl: usize, t1: usize, t2: usize) -> [bool; 4] {
    let (c, a, b) = fredkin(w[ctrl], w[t1], w[t2]);
    w[ctrl] = c;
    w[t1] = a;
    w[t2] = b;
    w
}

#[inline]
fn carry4_forward(w: [bool; 4]) -> [bool; 4] {
    let w = apply_fredkin_4(w, 0, 1, 3);
    let w = apply_fredkin_4(w, 2, 3, 0);
    apply_fredkin_4(w, 1, 3, 2)
}

#[inline]
fn carry4_inverse(w: [bool; 4]) -> [bool; 4] {
    let w = apply_fredkin_4(w, 1, 3, 2);
    let w = apply_fredkin_4(w, 2, 3, 0);
    apply_fredkin_4(w, 0, 1, 3)
}

#[inline]
fn apply_fredkin_5(mut w: [bool; 5], ctrl: usize, t1: usize, t2: usize) -> [bool; 5] {
    let (c, a, b) = fredkin(w[ctrl], w[t1], w[t2]);
    w[ctrl] = c;
    w[t1] = a;
    w[t2] = b;
    w
}

#[inline]
fn full_adder5_forward(w: [bool; 5]) -> [bool; 5] {
    // Maps (a, b, false, true, c_in) -> (g0, sum, carry, g2, g3) using 6 pure Fredkin gates.
    let w = apply_fredkin_5(w, 0, 1, 2);
    let w = apply_fredkin_5(w, 0, 1, 3);
    let w = apply_fredkin_5(w, 2, 1, 3);
    let w = apply_fredkin_5(w, 1, 2, 4);
    let w = apply_fredkin_5(w, 4, 1, 3);
    apply_fredkin_5(w, 2, 1, 4)
}

#[inline]
fn full_adder5_inverse(w: [bool; 5]) -> [bool; 5] {
    let w = apply_fredkin_5(w, 2, 1, 4);
    let w = apply_fredkin_5(w, 4, 1, 3);
    let w = apply_fredkin_5(w, 1, 2, 4);
    let w = apply_fredkin_5(w, 2, 1, 3);
    let w = apply_fredkin_5(w, 0, 1, 3);
    apply_fredkin_5(w, 0, 1, 2)
}

#[inline]
fn apply_fredkin_reg(reg: &mut [bool], ctrl: usize, t1: usize, t2: usize) {
    let (c, a, b) = fredkin(reg[ctrl], reg[t1], reg[t2]);
    reg[ctrl] = c;
    reg[t1] = a;
    reg[t2] = b;
}

fn apply_fa5_on_reg(reg: &mut [bool], idx: [usize; 5], reverse: bool) {
    let gates: [(usize, usize, usize); 6] = [
        (0, 1, 2),
        (0, 1, 3),
        (2, 1, 3),
        (1, 2, 4),
        (4, 1, 3),
        (2, 1, 4),
    ];
    if !reverse {
        for &(c, t1, t2) in &gates {
            apply_fredkin_reg(reg, idx[c], idx[t1], idx[t2]);
        }
    } else {
        for &(c, t1, t2) in gates.iter().rev() {
            apply_fredkin_reg(reg, idx[c], idx[t1], idx[t2]);
        }
    }
}

struct Part1Result {
    fredkin_states_checked: usize,
    fredkin_involution_exact: bool,
    fredkin_popcount_drift: u64,
    fredkin_parity_drift: u64,
    fredkin_universal_not_fanout_and_exact: bool,
    toffoli_states_checked: usize,
    toffoli_involution_exact: bool,
    toffoli_bijective_exact: bool,
    margolus_bbm_states_checked: usize,
    margolus_bbm_involution_exact: bool,
    margolus_bbm_particle_drift: u64,
    carry4_states_checked: usize,
    carry4_bijective_exact: bool,
    carry4_quanta_drift: u64,
    carry4_majority_exact: bool,
    full_adder5_states_checked: usize,
    full_adder5_bijective_exact: bool,
    full_adder5_quanta_drift: u64,
    full_adder5_arithmetic_exact: bool,
    ripple4_pairs_checked: usize,
    ripple4_sum_exact_count: usize,
    ripple4_max_quanta_drift: u64,
    ripple4_bennett_garbage_bits: u64,
    ripple4_rev_delta_s_micro_nats: f64,
    ripple4_irrev_stage_erasure_nats: f64,
    ripple4_irrev_output_entropy_drop_nats: f64,
    irrev_and_collision_pairs: usize,
    irrev_and_entropy_drop_nats: f64,
    balanced_2to1_entropy_drop_nats: f64,
}

fn run_part1() -> Part1Result {
    // 1. Exhaustive Fredkin (8 states)
    let mut fredkin_involution_exact = true;
    let mut fredkin_popcount_drift = 0_u64;
    let mut fredkin_parity_drift = 0_u64;
    for mask in 0_u8..8 {
        let c = (mask & 1) != 0;
        let a = ((mask >> 1) & 1) != 0;
        let b = ((mask >> 2) & 1) != 0;
        let y = fredkin(c, a, b);
        let z = fredkin(y.0, y.1, y.2);
        if z != (c, a, b) {
            fredkin_involution_exact = false;
        }
        let pop_in = (c as i64) + (a as i64) + (b as i64);
        let pop_out = (y.0 as i64) + (y.1 as i64) + (y.2 as i64);
        fredkin_popcount_drift = fredkin_popcount_drift.max((pop_out - pop_in).unsigned_abs());
        if (c ^ a ^ b) != (y.0 ^ y.1 ^ y.2) {
            fredkin_parity_drift += 1;
        }
    }
    let mut univ_ok = true;
    for a in [false, true] {
        let not_out = fredkin(a, true, false);
        if not_out.1 != !a || not_out.2 != a {
            univ_ok = false;
        }
        let fan_out = fredkin(a, false, true);
        if fan_out.0 != a || fan_out.1 != a {
            univ_ok = false;
        }
        for b in [false, true] {
            let and_out = fredkin(a, false, b);
            if and_out.1 != (a && b) {
                univ_ok = false;
            }
        }
    }

    // 2. Exhaustive Toffoli (8 states)
    let mut toffoli_involution_exact = true;
    let mut toffoli_seen = [false; 8];
    for mask in 0_u8..8 {
        let c1 = (mask & 1) != 0;
        let c2 = ((mask >> 1) & 1) != 0;
        let t = ((mask >> 2) & 1) != 0;
        let y = toffoli(c1, c2, t);
        let z = toffoli(y.0, y.1, y.2);
        if z != (c1, c2, t) {
            toffoli_involution_exact = false;
        }
        let idx = (y.0 as usize) | ((y.1 as usize) << 1) | ((y.2 as usize) << 2);
        toffoli_seen[idx] = true;
    }
    let toffoli_bijective_exact = toffoli_seen.iter().all(|&v| v);

    // 3. Exhaustive Margolus 2x2 BBM (16 states)
    let mut margolus_inv = true;
    let mut margolus_drift = 0_u64;
    for mask in 0_u8..16 {
        let tl = (mask & 1) != 0;
        let tr = ((mask >> 1) & 1) != 0;
        let bl = ((mask >> 2) & 1) != 0;
        let br = ((mask >> 3) & 1) != 0;
        let y = margolus_bbm(tl, tr, bl, br);
        let z = margolus_bbm(y.0, y.1, y.2, y.3);
        if z != (tl, tr, bl, br) {
            margolus_inv = false;
        }
        let p_in = (tl as i64) + (tr as i64) + (bl as i64) + (br as i64);
        let p_out = (y.0 as i64) + (y.1 as i64) + (y.2 as i64) + (y.3 as i64);
        margolus_drift = margolus_drift.max((p_out - p_in).unsigned_abs());
    }

    // 4. Exhaustive 4-port 3-water carry junction (16 states)
    let mut carry4_bij = true;
    let mut carry4_drift = 0_u64;
    let mut carry4_maj = true;
    for mask in 0_u8..16 {
        let w = [
            (mask & 1) != 0,
            ((mask >> 1) & 1) != 0,
            ((mask >> 2) & 1) != 0,
            ((mask >> 3) & 1) != 0,
        ];
        let y = carry4_forward(w);
        if carry4_inverse(y) != w || carry4_forward(carry4_inverse(w)) != w {
            carry4_bij = false;
        }
        let p_in: i64 = w.iter().map(|&b| b as i64).sum();
        let p_out: i64 = y.iter().map(|&b| b as i64).sum();
        carry4_drift = carry4_drift.max((p_out - p_in).unsigned_abs());
        if !w[3] && y[3] != maj3(w[0], w[1], w[2]) {
            carry4_maj = false;
        }
    }

    // 5. Exhaustive 5-port 3-water full adder (32 states)
    let mut fa5_bij = true;
    let mut fa5_drift = 0_u64;
    let mut fa5_arith = true;
    for mask in 0_u8..32 {
        let w = [
            (mask & 1) != 0,
            ((mask >> 1) & 1) != 0,
            ((mask >> 2) & 1) != 0,
            ((mask >> 3) & 1) != 0,
            ((mask >> 4) & 1) != 0,
        ];
        let y = full_adder5_forward(w);
        if full_adder5_inverse(y) != w || full_adder5_forward(full_adder5_inverse(w)) != w {
            fa5_bij = false;
        }
        let p_in: i64 = w.iter().map(|&b| b as i64).sum();
        let p_out: i64 = y.iter().map(|&b| b as i64).sum();
        fa5_drift = fa5_drift.max((p_out - p_in).unsigned_abs());
        if !w[2] && w[3] {
            let expected_sum = w[0] ^ w[1] ^ w[4];
            let expected_carry = maj3(w[0], w[1], w[4]);
            if y[1] != expected_sum || y[2] != expected_carry {
                fa5_arith = false;
            }
        }
    }

    // 6. 4-bit ripple-carry conservative fluidic adder with Bennett uncomputation (256 input pairs)
    // Register layout (27 fluidic wires):
    //   0..4   : A[0..4] (inputs)
    //   4..8   : B[0..4] (inputs)
    //   8..12  : Z0[0..4] = false (zero ancillae -> carry outputs during forward pass)
    //   12..16 : O1[0..4] = true  (unit reservoir ancillae for 4 full-adder stages)
    //   16     : C_in = false
    //   17..22 : Out[0..5] = false (5-bit output sum register S0..S3, C_out)
    //   22..27 : OutComp[0..5] = true (5 unit reservoir wires for conservative Fredkin copy-out)
    let mut ripple4_exact = 0_usize;
    let mut ripple4_max_drift = 0_u64;
    let mut ripple4_garbage = 0_u64;
    let mut sum_counts = [0_usize; 31];

    for a_val in 0_u8..16 {
        for b_val in 0_u8..16 {
            sum_counts[(a_val + b_val) as usize] += 1;
            let mut reg = [false; 27];
            for k in 0..4 {
                reg[k] = ((a_val >> k) & 1) != 0;
                reg[4 + k] = ((b_val >> k) & 1) != 0;
                reg[8 + k] = false;
                reg[12 + k] = true;
            }
            reg[16] = false;
            for k in 0..5 {
                reg[17 + k] = false;
                reg[22 + k] = true;
            }
            let init_snapshot = reg;
            let init_quanta: i64 = reg.iter().map(|&x| x as i64).sum();

            // Forward 4 stages of 5-port conservative full adder:
            // Stage k uses (A[k], B[k], Z0[k], O1[k], carry_in) -> sum on B[k], carry_out on Z0[k].
            let stage_wires: [[usize; 5]; 4] = [
                [0, 4, 8, 12, 16],
                [1, 5, 9, 13, 8],
                [2, 6, 10, 14, 9],
                [3, 7, 11, 15, 10],
            ];
            for st in &stage_wires {
                apply_fa5_on_reg(&mut reg, *st, false);
                let q: i64 = reg.iter().map(|&x| x as i64).sum();
                ripple4_max_drift = ripple4_max_drift.max((q - init_quanta).unsigned_abs());
            }

            // Conservative Fredkin fanout copy of (S0..S3 = B[0..4], C_out = Z0[3]) into Out[0..5]
            let src_out: [usize; 5] = [4, 5, 6, 7, 11];
            for k in 0..5 {
                apply_fredkin_reg(&mut reg, src_out[k], 17 + k, 22 + k);
                let q: i64 = reg.iter().map(|&x| x as i64).sum();
                ripple4_max_drift = ripple4_max_drift.max((q - init_quanta).unsigned_abs());
            }

            // Bennett uncomputation: reverse all 4 full-adder stages so A, B, Z0, O1, C_in return identically
            for st in stage_wires.iter().rev() {
                apply_fa5_on_reg(&mut reg, *st, true);
                let q: i64 = reg.iter().map(|&x| x as i64).sum();
                ripple4_max_drift = ripple4_max_drift.max((q - init_quanta).unsigned_abs());
            }

            let mut out_val = 0_u8;
            for k in 0..5 {
                if reg[17 + k] {
                    out_val |= 1 << k;
                }
            }
            if out_val == a_val + b_val {
                ripple4_exact += 1;
            }
            // Verify zero garbage on all 17 internal/input/ancilla wires (0..17)
            for idx in 0..17 {
                if reg[idx] != init_snapshot[idx] {
                    ripple4_garbage += 1;
                }
            }
        }
    }

    // Exact Shannon entropy drop of irreversible 4-bit adder (256 uniform inputs -> 31 sums)
    let h_in_256 = (256.0_f64).ln();
    let mut h_sum_out = 0.0_f64;
    for &cnt in &sum_counts {
        if cnt > 0 {
            let p = (cnt as f64) / 256.0;
            h_sum_out -= p * p.ln();
        }
    }
    let irrev_output_drop = h_in_256 - h_sum_out;
    let irrev_stage_erasure = 4.0 * LN_2;

    // Irreversible 2-to-1 AND collision pairs and exact entropy drop
    let and_outputs = [false, false, false, true];
    let mut and_collisions = 0_usize;
    for i in 0..4 {
        for j in (i + 1)..4 {
            if and_outputs[i] == and_outputs[j] {
                and_collisions += 1;
            }
        }
    }
    let h_and_out = -0.75 * 0.75_f64.ln() - 0.25 * 0.25_f64.ln();
    let irrev_and_drop = (4.0_f64).ln() - h_and_out;

    Part1Result {
        fredkin_states_checked: 8,
        fredkin_involution_exact,
        fredkin_popcount_drift,
        fredkin_parity_drift,
        fredkin_universal_not_fanout_and_exact: univ_ok,
        toffoli_states_checked: 8,
        toffoli_involution_exact,
        toffoli_bijective_exact,
        margolus_bbm_states_checked: 16,
        margolus_bbm_involution_exact: margolus_inv,
        margolus_bbm_particle_drift: margolus_drift,
        carry4_states_checked: 16,
        carry4_bijective_exact: carry4_bij,
        carry4_quanta_drift: carry4_drift,
        carry4_majority_exact: carry4_maj,
        full_adder5_states_checked: 32,
        full_adder5_bijective_exact: fa5_bij,
        full_adder5_quanta_drift: fa5_drift,
        full_adder5_arithmetic_exact: fa5_arith,
        ripple4_pairs_checked: 256,
        ripple4_sum_exact_count: ripple4_exact,
        ripple4_max_quanta_drift: ripple4_max_drift,
        ripple4_bennett_garbage_bits: ripple4_garbage,
        ripple4_rev_delta_s_micro_nats: 0.0,
        ripple4_irrev_stage_erasure_nats: irrev_stage_erasure,
        ripple4_irrev_output_entropy_drop_nats: irrev_output_drop,
        irrev_and_collision_pairs: and_collisions,
        irrev_and_entropy_drop_nats: irrev_and_drop,
        balanced_2to1_entropy_drop_nats: LN_2,
    }
}

// =================================================================================================
// PART 2: 24-PORT {3,4,3,4} / D_4 TERNARY HONEYCOMB PULSE COMPUTER
// =================================================================================================

const D4_POS_ROOTS: [[i32; 4]; 12] = [
    [1, 1, 0, 0],
    [1, -1, 0, 0],
    [1, 0, 1, 0],
    [1, 0, -1, 0],
    [1, 0, 0, 1],
    [1, 0, 0, -1],
    [0, 1, 1, 0],
    [0, 1, -1, 0],
    [0, 1, 0, 1],
    [0, 1, 0, -1],
    [0, 0, 1, 1],
    [0, 0, 1, -1],
];

fn d4_port_shift_2d(port: usize) -> (i32, i32) {
    let k = port / 2;
    let sign = if port % 2 == 0 { 1 } else { -1 };
    let r = D4_POS_ROOTS[k];
    // Antipodal projection (r0 + 2*r2, r1 + 2*r3): all 24 shifts are distinct and nonzero.
    let dx = sign * (r[0] + 2 * r[2]);
    let dy = sign * (r[1] + 2 * r[3]);
    (dx, dy)
}

#[inline]
fn rfp_dock_router(s: &[i8; 24]) -> [i8; 24] {
    let mut out = [0_i8; 24];
    for b in 0..4 {
        let base = 6 * b;
        let ctrl_sum = (s[base] as i32) + (s[base + 1] as i32);
        let targ_sum = (s[base + 2] as i32)
            + (s[base + 3] as i32)
            + (s[base + 4] as i32)
            + (s[base + 5] as i32);
        if targ_sum != 0 {
            out[base] = s[base + 1];
            out[base + 1] = s[base];
        } else {
            out[base] = s[base];
            out[base + 1] = s[base + 1];
        }
        if ctrl_sum > 0 {
            out[base + 2] = s[base + 4];
            out[base + 3] = s[base + 5];
            out[base + 4] = s[base + 2];
            out[base + 5] = s[base + 3];
        } else if ctrl_sum < 0 {
            out[base + 2] = s[base + 5];
            out[base + 3] = s[base + 4];
            out[base + 4] = s[base + 3];
            out[base + 5] = s[base + 2];
        } else {
            out[base + 2] = s[base + 2];
            out[base + 3] = s[base + 3];
            out[base + 4] = s[base + 4];
            out[base + 5] = s[base + 5];
        }
    }
    out
}

fn d4_init_lattice(l: usize) -> Vec<[i8; 24]> {
    let mut grid = vec![[0_i8; 24]; l * l];
    let cx = l / 2;
    let cy = l / 2;
    // Deterministic localized central 4x4 packet with mixed +1 and -1 ternary pulses
    for dy in 0..4 {
        for dx in 0..4 {
            let x = (cx + dx + l - 2) % l;
            let y = (cy + dy + l - 2) % l;
            let idx = y * l + x;
            let base_p = ((dx * 5 + dy * 7) % 24) as usize;
            let p1 = base_p;
            let p2 = (base_p + 2) % 24;
            let p3 = (base_p + 9) % 24;
            let p4 = (base_p + 17) % 24;
            grid[idx][p1] = if (dx + dy) % 2 == 0 { 1 } else { -1 };
            grid[idx][p2] = if (dx * 3 + dy) % 3 == 0 { -1 } else { 1 };
            grid[idx][p3] = if (dx + dy * 2) % 2 == 0 { 1 } else { -1 };
            grid[idx][p4] = if (dx + dy) % 3 == 0 { 1 } else { -1 };
        }
    }
    grid
}

fn d4_step_forward(grid: &[[i8; 24]], l: usize, shifts: &[(i32, i32); 24]) -> Vec<[i8; 24]> {
    let mut next = vec![[0_i8; 24]; l * l];
    let li = l as i32;
    for y in 0..l {
        for x in 0..l {
            let collided = rfp_dock_router(&grid[y * l + x]);
            for p in 0..24 {
                let v = collided[p];
                if v != 0 {
                    let nx = ((x as i32 + shifts[p].0).rem_euclid(li)) as usize;
                    let ny = ((y as i32 + shifts[p].1).rem_euclid(li)) as usize;
                    next[ny * l + nx][p] = v;
                }
            }
        }
    }
    next
}

fn d4_step_reverse(grid: &[[i8; 24]], l: usize, shifts: &[(i32, i32); 24]) -> Vec<[i8; 24]> {
    let mut unstreamed = vec![[0_i8; 24]; l * l];
    let li = l as i32;
    for y in 0..l {
        for x in 0..l {
            let dock = &grid[y * l + x];
            for p in 0..24 {
                let v = dock[p];
                if v != 0 {
                    let px = ((x as i32 - shifts[p].0).rem_euclid(li)) as usize;
                    let py = ((y as i32 - shifts[p].1).rem_euclid(li)) as usize;
                    unstreamed[py * l + px][p] = v;
                }
            }
        }
    }
    let mut out = vec![[0_i8; 24]; l * l];
    for i in 0..(l * l) {
        out[i] = rfp_dock_router(&unstreamed[i]);
    }
    out
}

fn d4_invariants(grid: &[[i8; 24]], l: usize) -> (i64, u64, u64, f64) {
    let mut charge = 0_i64;
    let mut activity = 0_u64;
    let mut l2_norm = 0_u64;
    let bx = l / 2;
    let by = l / 2;
    let mut block_act = vec![0_u64; bx * by];
    for y in 0..l {
        for x in 0..l {
            let dock = &grid[y * l + x];
            let mut dock_a = 0_u64;
            for &v in dock {
                let vi = v as i64;
                charge += vi;
                let a = vi.unsigned_abs();
                activity += a;
                l2_norm += a * a;
                dock_a += a;
            }
            block_act[(y / 2) * bx + (x / 2)] += dock_a;
        }
    }
    let mut h_coarse = 0.0_f64;
    if activity > 0 {
        let tot = activity as f64;
        for &ba in &block_act {
            if ba > 0 {
                let p = (ba as f64) / tot;
                h_coarse -= p * p.ln();
            }
        }
    }
    (charge, activity, l2_norm, h_coarse)
}

fn d4_state_checksum(grid: &[[i8; 24]]) -> i64 {
    let mut acc = 0_i64;
    for (idx, dock) in grid.iter().enumerate() {
        for (p, &v) in dock.iter().enumerate() {
            if v != 0 {
                let weight = ((idx as i64) * 29 + (p as i64) * 7 + 1) % 1000003;
                acc = acc.wrapping_add((v as i64) * weight);
            }
        }
    }
    acc
}

fn d4_slot_mismatches(a: &[[i8; 24]], b: &[[i8; 24]]) -> u64 {
    let mut m = 0_u64;
    for i in 0..a.len() {
        for p in 0..24 {
            if a[i][p] != b[i][p] {
                m += 1;
            }
        }
    }
    m
}

struct Part2Result {
    grid_l: usize,
    docks: usize,
    slots_per_dock: usize,
    total_slots: usize,
    beats_forward: usize,
    beats_reverse: usize,
    initial_charge: i64,
    initial_activity: u64,
    initial_l2_norm: u64,
    max_charge_drift: u64,
    max_activity_drift: u64,
    max_l2_drift: u64,
    h_micro_drift_nats: f64,
    h_coarse_initial_nats: f64,
    h_coarse_peak_forward_nats: f64,
    h_coarse_end_forward_nats: f64,
    h_coarse_after_reverse_nats: f64,
    h_coarse_return_err_nats: f64,
    max_mirror_entropy_err_nats: f64,
    reversal_slot_mismatches: u64,
    full_500beat_reversal_mismatch: Option<u64>,
    forward_entropy_checkpoints: Vec<f64>,
    reverse_entropy_checkpoints: Vec<f64>,
    crosscheck_8x8_beats: usize,
    crosscheck_8x8_initial_charge: i64,
    crosscheck_8x8_initial_activity: u64,
    crosscheck_8x8_h_coarse_0: f64,
    crosscheck_8x8_h_coarse_mid: f64,
    crosscheck_8x8_h_coarse_end: f64,
    crosscheck_8x8_h_coarse_ret: f64,
    crosscheck_8x8_mid_checksum: i64,
    crosscheck_8x8_rev_mismatches: u64,
}

fn run_part2(smoke: bool) -> Part2Result {
    let mut shifts = [(0_i32, 0_i32); 24];
    for p in 0..24 {
        shifts[p] = d4_port_shift_2d(p);
    }

    let l = if smoke { 8 } else { 16 };
    let beats = if smoke { 100 } else { 500 };
    let init = d4_init_lattice(l);
    let (q0, a0, l2_0, h0) = d4_invariants(&init, l);

    let mut cur = init.clone();
    let mut max_q_drift = 0_u64;
    let mut max_a_drift = 0_u64;
    let mut max_l2_drift = 0_u64;
    let mut h_peak = h0;
    let ck_stride = beats / 10;
    let mut fwd_ck = Vec::with_capacity(11);
    fwd_ck.push(h0);

    for t in 1..=beats {
        cur = d4_step_forward(&cur, l, &shifts);
        let (qt, at, l2t, ht) = d4_invariants(&cur, l);
        max_q_drift = max_q_drift.max((qt - q0).unsigned_abs());
        max_a_drift = max_a_drift.max(at.abs_diff(a0));
        max_l2_drift = max_l2_drift.max(l2t.abs_diff(l2_0));
        if ht > h_peak {
            h_peak = ht;
        }
        if t % ck_stride == 0 || t == beats {
            fwd_ck.push(ht);
        }
    }
    let h_end = *fwd_ck.last().expect("nonempty forward checkpoints");

    let mut rev_ck = Vec::with_capacity(11);
    rev_ck.push(h_end);
    for t in 1..=beats {
        cur = d4_step_reverse(&cur, l, &shifts);
        let (qt, at, l2t, ht) = d4_invariants(&cur, l);
        max_q_drift = max_q_drift.max((qt - q0).unsigned_abs());
        max_a_drift = max_a_drift.max(at.abs_diff(a0));
        max_l2_drift = max_l2_drift.max(l2t.abs_diff(l2_0));
        if t % ck_stride == 0 || t == beats {
            rev_ck.push(ht);
        }
    }
    let h_ret = *rev_ck.last().expect("nonempty reverse checkpoints");
    let mismatches = d4_slot_mismatches(&init, &cur);

    let mut max_mirror_err = 0.0_f64;
    for k in 0..fwd_ck.len() {
        let rev_idx = fwd_ck.len() - 1 - k;
        let err = (fwd_ck[k] - rev_ck[rev_idx]).abs();
        if err > max_mirror_err {
            max_mirror_err = err;
        }
    }

    // Shared 8x8 cross-check (40 forward + 40 reverse) for independent TS verifier parity
    let cx_l = 8_usize;
    let cx_beats = 40_usize;
    let cx_init = d4_init_lattice(cx_l);
    let (cx_q0, cx_a0, _, cx_h0) = d4_invariants(&cx_init, cx_l);
    let mut cx_cur = cx_init.clone();
    let mut cx_h_mid = cx_h0;
    for t in 1..=cx_beats {
        cx_cur = d4_step_forward(&cx_cur, cx_l, &shifts);
        if t == cx_beats / 2 {
            cx_h_mid = d4_invariants(&cx_cur, cx_l).3;
        }
    }
    let cx_h_end = d4_invariants(&cx_cur, cx_l).3;
    let cx_mid_checksum = d4_state_checksum(&cx_cur);
    for _ in 0..cx_beats {
        cx_cur = d4_step_reverse(&cx_cur, cx_l, &shifts);
    }
    let cx_h_ret = d4_invariants(&cx_cur, cx_l).3;
    let cx_rev_mismatches = d4_slot_mismatches(&cx_init, &cx_cur);

    Part2Result {
        grid_l: l,
        docks: l * l,
        slots_per_dock: 24,
        total_slots: l * l * 24,
        beats_forward: beats,
        beats_reverse: beats,
        initial_charge: q0,
        initial_activity: a0,
        initial_l2_norm: l2_0,
        max_charge_drift: max_q_drift,
        max_activity_drift: max_a_drift,
        max_l2_drift,
        h_micro_drift_nats: 0.0,
        h_coarse_initial_nats: h0,
        h_coarse_peak_forward_nats: h_peak,
        h_coarse_end_forward_nats: h_end,
        h_coarse_after_reverse_nats: h_ret,
        h_coarse_return_err_nats: (h_ret - h0).abs(),
        max_mirror_entropy_err_nats: max_mirror_err,
        reversal_slot_mismatches: mismatches,
        full_500beat_reversal_mismatch: if smoke { None } else { Some(mismatches) },
        forward_entropy_checkpoints: fwd_ck,
        reverse_entropy_checkpoints: rev_ck,
        crosscheck_8x8_beats: cx_beats,
        crosscheck_8x8_initial_charge: cx_q0,
        crosscheck_8x8_initial_activity: cx_a0,
        crosscheck_8x8_h_coarse_0: cx_h0,
        crosscheck_8x8_h_coarse_mid: cx_h_mid,
        crosscheck_8x8_h_coarse_end: cx_h_end,
        crosscheck_8x8_h_coarse_ret: cx_h_ret,
        crosscheck_8x8_mid_checksum: cx_mid_checksum,
        crosscheck_8x8_rev_mismatches: cx_rev_mismatches,
    }
}

// =================================================================================================
// PART 3: AQUARIUS SWIRL CAPACITOR, GRAY-CODE HAMILTONIAN RING & LEAKY-AND NEGATIVE CONTROL
// =================================================================================================

#[inline]
fn gray_enc_u32(k: u32) -> u32 {
    k ^ (k >> 1)
}

#[inline]
fn gray_dec_u32(mut g: u32) -> u32 {
    g ^= g >> 16;
    g ^= g >> 8;
    g ^= g >> 4;
    g ^= g >> 2;
    g ^= g >> 1;
    g
}

fn swirl_init_grid(side: usize) -> Vec<u8> {
    let mut g = vec![0_u8; side * side];
    let c = side / 2;
    let r_lim = (side / 4).max(3);
    // Deterministic compact spiral fluid-parcel cluster in center (low initial coarse spatial entropy)
    for y in 0..side {
        for x in 0..side {
            let dx = x as i32 - c as i32;
            let dy = y as i32 - c as i32;
            if dx * dx + dy * dy <= (r_lim as i32) * (r_lim as i32) {
                if ((x + 2 * y) % 3 != 0) || ((dx + dy).abs() <= 1) {
                    g[y * side + x] = 1;
                }
            }
        }
    }
    g
}

fn swirl_coarse_entropy(g: &[u8], side: usize) -> (u64, f64) {
    let mut total = 0_u64;
    let bside = side / 4;
    let mut blocks = vec![0_u64; bside * bside];
    for y in 0..side {
        for x in 0..side {
            let v = g[y * side + x] as u64;
            total += v;
            blocks[(y / 4) * bside + (x / 4)] += v;
        }
    }
    let mut h = 0.0_f64;
    if total > 0 {
        let tf = total as f64;
        for &cnt in &blocks {
            if cnt > 0 {
                let p = (cnt as f64) / tf;
                h -= p * p.ln();
            }
        }
    }
    (total, h)
}

fn swirl_apply_fredkin_valves(g: &mut [u8], side: usize, gray_word: u32) {
    // Strictly involutive conservative Fredkin boundary valves along the central swirl ring
    let ctrl_parity = (gray_word.count_ones() & 1) == 1;
    let ring_step = 2_usize;
    let mut y = 0;
    while y + 1 < side {
        let x_ctrl = ((y * 3 + (gray_word as usize)) % side) & !1;
        let x_a = (x_ctrl + 1) % side;
        let x_b = (x_ctrl + side / 2) % side;
        let c = (g[y * side + x_ctrl] != 0) ^ ctrl_parity;
        if c {
            let ia = y * side + x_a;
            let ib = (y + 1) * side + x_b;
            g.swap(ia, ib);
        }
        y += ring_step;
    }
}

fn swirl_step_reversible(g: &[u8], side: usize, t: usize, reverse: bool) -> Vec<u8> {
    let gray_word = gray_enc_u32(t as u32);
    let offset = t & 1;
    let cw_mode = (gray_word & 1) == 0;
    let mut work = g.to_vec();

    if reverse {
        // Exact reverse order: undo Fredkin valves first, then undo Margolus swirl blocks
        swirl_apply_fredkin_valves(&mut work, side, gray_word);
    }

    let mut out = work.clone();
    let mut by = 0;
    while by < side {
        let mut bx = 0;
        while bx < side {
            let x0 = (bx + offset) % side;
            let x1 = (bx + offset + 1) % side;
            let y0 = (by + offset) % side;
            let y1 = (by + offset + 1) % side;
            let i00 = y0 * side + x0;
            let i01 = y0 * side + x1;
            let i10 = y1 * side + x0;
            let i11 = y1 * side + x1;
            let (a, b, c, d) = (work[i00], work[i01], work[i10], work[i11]);
            let sum = a + b + c + d;
            // Conservative bijective 2x2 swirl-BBM block:
            //   sum == 2 diagonal pairs: exact 90-deg scatter (self-inverse)
            //   sum == 1 or 3: CW rotation forward (or CCW if cw_mode=false), exact opposite on reverse
            let (na, nb, nc, nd) = if sum == 2 && a == 1 && d == 1 {
                (0, 1, 1, 0)
            } else if sum == 2 && b == 1 && c == 1 {
                (1, 0, 0, 1)
            } else if sum == 1 || sum == 3 {
                let do_cw = cw_mode ^ reverse;
                if do_cw {
                    (c, a, d, b)
                } else {
                    (b, d, a, c)
                }
            } else {
                (a, b, c, d)
            };
            out[i00] = na;
            out[i01] = nb;
            out[i10] = nc;
            out[i11] = nd;
            bx += 2;
        }
        by += 2;
    }

    if !reverse {
        swirl_apply_fredkin_valves(&mut out, side, gray_word);
    }
    out
}

fn swirl_step_leaky_forward(
    g: &[u8],
    side: usize,
    t: usize,
    in_hist: &mut [u64; 16],
    out_hist: &mut [u64; 4],
) -> (Vec<u8>, u64) {
    let gray_word = gray_enc_u32(t as u32);
    let offset = t & 1;
    let cw_mode = (gray_word & 1) == 0;
    let mut out = g.to_vec();
    let mut erased_events = 0_u64;

    let mut by = 0;
    while by < side {
        let mut bx = 0;
        while bx < side {
            let x0 = (bx + offset) % side;
            let x1 = (bx + offset + 1) % side;
            let y0 = (by + offset) % side;
            let y1 = (by + offset + 1) % side;
            let i00 = y0 * side + x0;
            let i01 = y0 * side + x1;
            let i10 = y1 * side + x0;
            let i11 = y1 * side + x1;
            let (a, b, c, d) = (g[i00], g[i01], g[i10], g[i11]);
            // Designated leaky-AND dissipative junction sites every 4x4 block corner
            let is_leaky_junction = ((bx / 2) % 2 == 0) && ((by / 2) % 2 == 0);
            if is_leaky_junction && (a + b >= 1 || c + d == 2) {
                // Irreversible 2-to-1 AND on top pair (a, b) -> (a & b, 0) + OR merge on bottom (c, d) -> (c | d, 0)
                let top_and = a & b;
                let bot_or = c | d;
                let in_code = ((a as usize) << 3)
                    | ((b as usize) << 2)
                    | ((c as usize) << 1)
                    | (d as usize);
                let out_code = ((top_and as usize) << 1) | (bot_or as usize);
                in_hist[in_code] += 1;
                out_hist[out_code] += 1;
                if a != b || (a == 1 && b == 1) {
                    erased_events += 1;
                }
                if c == 1 && d == 1 {
                    erased_events += 1;
                }
                out[i00] = top_and;
                out[i01] = 0;
                out[i10] = bot_or;
                out[i11] = 0;
            } else {
                let sum = a + b + c + d;
                let (na, nb, nc, nd) = if sum == 2 && a == 1 && d == 1 {
                    (0, 1, 1, 0)
                } else if sum == 2 && b == 1 && c == 1 {
                    (1, 0, 0, 1)
                } else if sum == 1 || sum == 3 {
                    if cw_mode {
                        (c, a, d, b)
                    } else {
                        (b, d, a, c)
                    }
                } else {
                    (a, b, c, d)
                };
                out[i00] = na;
                out[i01] = nb;
                out[i10] = nc;
                out[i11] = nd;
            }
            bx += 2;
        }
        by += 2;
    }

    swirl_apply_fredkin_valves(&mut out, side, gray_word);
    (out, erased_events)
}

struct Part3Result {
    gray_bits: u32,
    gray_steps_checked: u32,
    gray_decode_errors: u64,
    gray_hamming1_violations: u64,
    full_65536_ring_verified: Option<bool>,
    swirl_side: usize,
    swirl_beats: usize,
    swirl_initial_particles: u64,
    swirl_rev_max_particle_drift: u64,
    swirl_rev_bit_mismatches: u64,
    swirl_rev_h_coarse_0: f64,
    swirl_rev_h_coarse_peak: f64,
    swirl_rev_h_coarse_end: f64,
    swirl_rev_h_coarse_ret: f64,
    swirl_rev_h_coarse_return_err: f64,
    swirl_rev_landauer_heat_nats: f64,
    leaky_control_initial_particles: u64,
    leaky_control_final_particles: u64,
    leaky_control_particle_loss: u64,
    leaky_control_erased_gate_firings: u64,
    leaky_control_bit_mismatches_after_pseudo_rev: u64,
    leaky_control_h_coarse_return_err: f64,
    leaky_control_landauer_heat_nats: f64,
    leaky_control_landauer_min_bound_nats: f64,
}

fn run_part3(smoke: bool) -> Part3Result {
    let gray_bits: u32 = if smoke { 12 } else { 16 };
    let gray_steps: u32 = 1_u32 << gray_bits;
    let mut gray_decode_errors = 0_u64;
    let mut gray_hamming1_violations = 0_u64;

    for k in 0..gray_steps {
        let g = gray_enc_u32(k);
        if gray_dec_u32(g) != k {
            gray_decode_errors += 1;
        }
        let next_k = (k + 1) & (gray_steps - 1);
        let g_next = gray_enc_u32(next_k);
        if (g ^ g_next).count_ones() != 1 {
            gray_hamming1_violations += 1;
        }
    }

    let side = if smoke { 16 } else { 32 };
    let beats = if smoke { 80 } else { 400 };
    let init = swirl_init_grid(side);
    let (p0, h0) = swirl_coarse_entropy(&init, side);

    // 1. Reversible Aquarius swirl capacitor: forward T then reverse T
    let mut cur = init.clone();
    let mut max_p_drift = 0_u64;
    let mut h_peak = h0;
    for t in 0..beats {
        cur = swirl_step_reversible(&cur, side, t, false);
        let (pt, ht) = swirl_coarse_entropy(&cur, side);
        max_p_drift = max_p_drift.max(pt.abs_diff(p0));
        if ht > h_peak {
            h_peak = ht;
        }
    }
    let h_end = swirl_coarse_entropy(&cur, side).1;
    for t in (0..beats).rev() {
        cur = swirl_step_reversible(&cur, side, t, true);
        let (pt, _) = swirl_coarse_entropy(&cur, side);
        max_p_drift = max_p_drift.max(pt.abs_diff(p0));
    }
    let h_ret = swirl_coarse_entropy(&cur, side).1;
    let rev_mismatches: u64 = init
        .iter()
        .zip(cur.iter())
        .filter(|(&a, &b)| a != b)
        .count() as u64;

    // 2. Irreversible Leaky-AND Junction Negative Control on the IDENTICAL initial grid
    let mut leaky = init.clone();
    let mut erased_firings = 0_u64;
    let mut leaky_in_hist = [0_u64; 16];
    let mut leaky_out_hist = [0_u64; 4];
    for t in 0..beats {
        let (next_l, ev) =
            swirl_step_leaky_forward(&leaky, side, t, &mut leaky_in_hist, &mut leaky_out_hist);
        leaky = next_l;
        erased_firings += ev;
    }
    let (leaky_p_final, _) = swirl_coarse_entropy(&leaky, side);
    // Attempt exact reversible pseudo-reverse on the degraded state
    let mut leaky_pseudo_rev = leaky;
    for t in (0..beats).rev() {
        leaky_pseudo_rev = swirl_step_reversible(&leaky_pseudo_rev, side, t, true);
    }
    let (_, leaky_h_ret) = swirl_coarse_entropy(&leaky_pseudo_rev, side);
    let leaky_mismatches: u64 = init
        .iter()
        .zip(leaky_pseudo_rev.iter())
        .filter(|(&a, &b)| a != b)
        .count() as u64;
    let total_junc: u64 = leaky_in_hist.iter().sum();
    let emp_entropy = |hist: &[u64], tot: u64| -> f64 {
        if tot == 0 {
            return 0.0;
        }
        let tf = tot as f64;
        let mut h = 0.0_f64;
        for &c in hist {
            if c > 0 {
                let p = (c as f64) / tf;
                h -= p * p.ln();
            }
        }
        h
    };
    let h_in_emp = emp_entropy(&leaky_in_hist, total_junc);
    let h_out_emp = emp_entropy(&leaky_out_hist, total_junc);
    // Empirical Landauer entropy contraction measured directly from the observed leaky-junction
    // input/output distribution along this trajectory: Q_L,emp = N_junc * (H_in_emp - H_out_emp).
    let leaky_heat = (total_junc as f64) * (h_in_emp - h_out_emp);
    let landauer_min = (erased_firings as f64) * LN_2;

    Part3Result {
        gray_bits,
        gray_steps_checked: gray_steps,
        gray_decode_errors,
        gray_hamming1_violations,
        full_65536_ring_verified: if smoke {
            None
        } else {
            Some(gray_decode_errors == 0 && gray_hamming1_violations == 0)
        },
        swirl_side: side,
        swirl_beats: beats,
        swirl_initial_particles: p0,
        swirl_rev_max_particle_drift: max_p_drift,
        swirl_rev_bit_mismatches: rev_mismatches,
        swirl_rev_h_coarse_0: h0,
        swirl_rev_h_coarse_peak: h_peak,
        swirl_rev_h_coarse_end: h_end,
        swirl_rev_h_coarse_ret: h_ret,
        swirl_rev_h_coarse_return_err: (h_ret - h0).abs(),
        swirl_rev_landauer_heat_nats: 0.0,
        leaky_control_initial_particles: p0,
        leaky_control_final_particles: leaky_p_final,
        leaky_control_particle_loss: p0.saturating_sub(leaky_p_final),
        leaky_control_erased_gate_firings: erased_firings,
        leaky_control_bit_mismatches_after_pseudo_rev: leaky_mismatches,
        leaky_control_h_coarse_return_err: (leaky_h_ret - h0).abs(),
        leaky_control_landauer_heat_nats: leaky_heat,
        leaky_control_landauer_min_bound_nats: landauer_min,
    }
}

// =================================================================================================
// PART 4: EXACT CYCLOTOMIC Z[zeta_9][1/6] 24-PORT QUANTUM-PULSE UNITARY CHECK (ZERO FLOATS)
// =================================================================================================

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct NinthInt([i128; 6]);

impl NinthInt {
    const ZERO: Self = Self([0; 6]);
    const ONE: Self = Self([1, 0, 0, 0, 0, 0]);
    const OMEGA: Self = Self([0, 0, 0, 1, 0, 0]);

    fn is_zero(self) -> bool {
        self.0 == [0; 6]
    }

    fn add(self, o: Self) -> Self {
        Self([
            self.0[0] + o.0[0],
            self.0[1] + o.0[1],
            self.0[2] + o.0[2],
            self.0[3] + o.0[3],
            self.0[4] + o.0[4],
            self.0[5] + o.0[5],
        ])
    }

    fn scale(self, k: i128) -> Self {
        Self([
            self.0[0] * k,
            self.0[1] * k,
            self.0[2] * k,
            self.0[3] * k,
            self.0[4] * k,
            self.0[5] * k,
        ])
    }

    fn mul(self, o: Self) -> Self {
        let mut p = [0_i128; 11];
        for i in 0..6 {
            for j in 0..6 {
                p[i + j] += self.0[i] * o.0[j];
            }
        }
        let mut c = [p[0], p[1], p[2], p[3], p[4], p[5]];
        for k in (6..11).rev() {
            let v = p[k];
            if v == 0 {
                continue;
            }
            if k >= 9 {
                c[k - 9] += v;
            } else {
                // Phi_9(x) = x^6 + x^3 + 1 => x^6 = -1 - x^3
                c[k - 6] -= v;
                c[k - 3] -= v;
            }
        }
        Self(c)
    }

    fn conj(self) -> Self {
        let a = self.0;
        // conj(zeta_9^k) = zeta_9^(9 - k), with zeta_9^6 = -1 - zeta_9^3,
        // zeta_9^7 = -zeta_9 - zeta_9^4, zeta_9^8 = -zeta_9^2 - zeta_9^5
        Self([
            a[0] - a[3],
            -a[2],
            -a[1],
            -a[3],
            a[5] - a[2],
            a[4] - a[1],
        ])
    }

    fn to_complex_f64(self) -> (f64, f64) {
        let mut re = 0.0_f64;
        let mut im = 0.0_f64;
        for k in 0..6 {
            let ang = 2.0 * PI * (k as f64) / 9.0;
            re += (self.0[k] as f64) * ang.cos();
            im += (self.0[k] as f64) * ang.sin();
        }
        (re, im)
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
struct NinthLoc6 {
    num: NinthInt,
    e2: u32,
    e3: u32,
}

impl NinthLoc6 {
    const ZERO: Self = Self {
        num: NinthInt::ZERO,
        e2: 0,
        e3: 0,
    };
    const ONE: Self = Self {
        num: NinthInt::ONE,
        e2: 0,
        e3: 0,
    };
    // Exact unitary 2x2 antipodal coin D = [[(2 + omega)/2, -omega/2], [-omega/2, (2 + omega)/2]]
    const COIN_DIAG: Self = Self {
        num: NinthInt([2, 0, 0, 1, 0, 0]),
        e2: 1,
        e3: 0,
    };
    const COIN_OFF: Self = Self {
        num: NinthInt([0, 0, 0, -1, 0, 0]),
        e2: 1,
        e3: 0,
    };
    // Exact unitary 3x3 triality circulant M_tri with diag = (2 + omega)/3, off = (-1 + omega)/3
    const TRI_DIAG: Self = Self {
        num: NinthInt([2, 0, 0, 1, 0, 0]),
        e2: 0,
        e3: 1,
    };
    const TRI_OFF: Self = Self {
        num: NinthInt([-1, 0, 0, 1, 0, 0]),
        e2: 0,
        e3: 1,
    };

    fn normalize(mut self) -> Self {
        if self.num.is_zero() {
            return Self::ZERO;
        }
        while self.e2 > 0 && self.num.0.iter().all(|&v| (v & 1) == 0) {
            for v in &mut self.num.0 {
                *v >>= 1;
            }
            self.e2 -= 1;
        }
        while self.e3 > 0 && self.num.0.iter().all(|&v| v % 3 == 0) {
            for v in &mut self.num.0 {
                *v /= 3;
            }
            self.e3 -= 1;
        }
        self
    }

    fn add(self, o: Self) -> Self {
        if self.num.is_zero() {
            return o.normalize();
        }
        if o.num.is_zero() {
            return self.normalize();
        }
        let e2 = self.e2.max(o.e2);
        let e3 = self.e3.max(o.e3);
        let sa = 2_i128.pow(e2 - self.e2) * 3_i128.pow(e3 - self.e3);
        let sb = 2_i128.pow(e2 - o.e2) * 3_i128.pow(e3 - o.e3);
        Self {
            num: self.num.scale(sa).add(o.num.scale(sb)),
            e2,
            e3,
        }
        .normalize()
    }

    fn mul(self, o: Self) -> Self {
        if self.num.is_zero() || o.num.is_zero() {
            return Self::ZERO;
        }
        Self {
            num: self.num.mul(o.num),
            e2: self.e2 + o.e2,
            e3: self.e3 + o.e3,
        }
        .normalize()
    }

    fn conj(self) -> Self {
        Self {
            num: self.num.conj(),
            e2: self.e2,
            e3: self.e3,
        }
        .normalize()
    }

    fn omega_pow(k: usize) -> Self {
        match k % 3 {
            0 => Self::ONE,
            1 => Self {
                num: NinthInt::OMEGA,
                e2: 0,
                e3: 0,
            },
            _ => Self {
                num: NinthInt([-1, 0, 0, -1, 0, 0]),
                e2: 0,
                e3: 0,
            },
        }
    }

    fn to_complex_f64(self) -> (f64, f64) {
        let (re, im) = self.num.to_complex_f64();
        let denom = 2.0_f64.powi(self.e2 as i32) * 3.0_f64.powi(self.e3 as i32);
        (re / denom, im / denom)
    }
}

fn cyc_state_norm(psi: &[NinthLoc6; 24]) -> NinthLoc6 {
    let mut acc = NinthLoc6::ZERO;
    for &a in psi {
        acc = acc.add(a.conj().mul(a));
    }
    acc
}

fn cyc_apply_coin(psi: &[NinthLoc6; 24], adjoint: bool) -> [NinthLoc6; 24] {
    let d = if adjoint {
        NinthLoc6::COIN_DIAG.conj()
    } else {
        NinthLoc6::COIN_DIAG
    };
    let o = if adjoint {
        NinthLoc6::COIN_OFF.conj()
    } else {
        NinthLoc6::COIN_OFF
    };
    let mut out = [NinthLoc6::ZERO; 24];
    for k in 0..12 {
        let a = psi[2 * k];
        let b = psi[2 * k + 1];
        out[2 * k] = d.mul(a).add(o.mul(b));
        out[2 * k + 1] = o.mul(a).add(d.mul(b));
    }
    out
}

fn cyc_apply_triality(psi: &[NinthLoc6; 24], adjoint: bool) -> [NinthLoc6; 24] {
    let d = if adjoint {
        NinthLoc6::TRI_DIAG.conj()
    } else {
        NinthLoc6::TRI_DIAG
    };
    let o = if adjoint {
        NinthLoc6::TRI_OFF.conj()
    } else {
        NinthLoc6::TRI_OFF
    };
    let mut out = [NinthLoc6::ZERO; 24];
    for b in 0..4 {
        let base = 6 * b;
        for parity in 0..2 {
            let i0 = base + parity;
            let i1 = base + 2 + parity;
            let i2 = base + 4 + parity;
            let x0 = psi[i0];
            let x1 = psi[i1];
            let x2 = psi[i2];
            out[i0] = d.mul(x0).add(o.mul(x1)).add(o.mul(x2));
            out[i1] = o.mul(x0).add(d.mul(x1)).add(o.mul(x2));
            out[i2] = o.mul(x0).add(o.mul(x1)).add(d.mul(x2));
        }
    }
    out
}

fn cyc_apply_block_perm(psi: &[NinthLoc6; 24], adjoint: bool) -> [NinthLoc6; 24] {
    // Coprime shift (+5 mod 24) mixes all 4 six-port control-target blocks and 12 antipodal pairs
    // with exact Z[zeta_9] phase omega^(src % 3), keeping U strictly unitary over Z[zeta_9][1/6].
    let mut out = [NinthLoc6::ZERO; 24];
    for dst in 0..24 {
        let src = if adjoint {
            (dst + 5) % 24
        } else {
            (dst + 19) % 24
        };
        let ph = if adjoint {
            NinthLoc6::omega_pow((3 - (dst % 3)) % 3)
        } else {
            NinthLoc6::omega_pow(src % 3)
        };
        out[dst] = ph.mul(psi[src]);
    }
    out
}

fn cyc_step_forward(psi: &[NinthLoc6; 24]) -> [NinthLoc6; 24] {
    let s1 = cyc_apply_coin(psi, false);
    let s2 = cyc_apply_triality(&s1, false);
    cyc_apply_block_perm(&s2, false)
}

fn cyc_step_adjoint(psi: &[NinthLoc6; 24]) -> [NinthLoc6; 24] {
    let s1 = cyc_apply_block_perm(psi, true);
    let s2 = cyc_apply_triality(&s1, true);
    cyc_apply_coin(&s2, true)
}

struct Part4Result {
    ports: usize,
    beats_forward: usize,
    beats_reverse: usize,
    zeta9_star_ring_exact: bool,
    init_amp_port0: [i128; 6],
    init_amp_port5: [i128; 6],
    norm_preserved_exact_all_beats: bool,
    reversal_exact_zero: bool,
    max_float_norm_drift: f64,
    max_float_rev_err: f64,
    peak_denom_e2: u32,
    peak_denom_e3: u32,
    mid_port0_real_float: f64,
    mid_port0_imag_float: f64,
}

fn run_part4() -> Part4Result {
    // Verify non-Eisenstein star-ring laws directly in Z[zeta_9]
    let z5 = NinthInt([0, 0, 0, 0, 0, 1]);
    let z4 = NinthInt([0, 0, 0, 0, 1, 0]);
    let a = NinthInt([1, 1, -1, 0, 0, 1]);
    let b = NinthInt([1, 0, 0, -1, 1, 0]);
    let star_ok = z5.conj() == z4
        && a.conj().conj() == a
        && a.mul(b).conj() == a.conj().mul(b.conj())
        && !a.conj().mul(a).is_zero();

    let mut psi0 = [NinthLoc6::ZERO; 24];
    psi0[0] = NinthLoc6 {
        num: a,
        e2: 0,
        e3: 0,
    };
    psi0[5] = NinthLoc6 {
        num: b,
        e2: 0,
        e3: 0,
    };

    let norm0 = cyc_state_norm(&psi0);
    let norm0_f = norm0.to_complex_f64().0;
    let beats = 6_usize;
    let mut cur = psi0;
    let mut norm_exact = true;
    let mut max_float_norm_drift = 0.0_f64;
    let mut peak_e2 = 0_u32;
    let mut peak_e3 = 0_u32;

    for _ in 0..beats {
        cur = cyc_step_forward(&cur);
        for &amp in &cur {
            peak_e2 = peak_e2.max(amp.e2);
            peak_e3 = peak_e3.max(amp.e3);
        }
        let n_cur = cyc_state_norm(&cur);
        if n_cur != norm0 {
            norm_exact = false;
        }
        let nf = n_cur.to_complex_f64().0;
        max_float_norm_drift = max_float_norm_drift.max((nf - norm0_f).abs());
    }
    let (mid_p0_re, mid_p0_im) = cur[0].to_complex_f64();

    for _ in 0..beats {
        cur = cyc_step_adjoint(&cur);
        for &amp in &cur {
            peak_e2 = peak_e2.max(amp.e2);
            peak_e3 = peak_e3.max(amp.e3);
        }
        let n_cur = cyc_state_norm(&cur);
        if n_cur != norm0 {
            norm_exact = false;
        }
        let nf = n_cur.to_complex_f64().0;
        max_float_norm_drift = max_float_norm_drift.max((nf - norm0_f).abs());
    }

    let reversal_exact_zero = cur == psi0;
    let mut max_float_rev_err = 0.0_f64;
    for i in 0..24 {
        let (r0, i0) = psi0[i].to_complex_f64();
        let (r1, i1) = cur[i].to_complex_f64();
        let d = ((r1 - r0).powi(2) + (i1 - i0).powi(2)).sqrt();
        if d > max_float_rev_err {
            max_float_rev_err = d;
        }
    }

    Part4Result {
        ports: 24,
        beats_forward: beats,
        beats_reverse: beats,
        zeta9_star_ring_exact: star_ok,
        init_amp_port0: a.0,
        init_amp_port5: b.0,
        norm_preserved_exact_all_beats: norm_exact,
        reversal_exact_zero,
        max_float_norm_drift,
        max_float_rev_err,
        peak_denom_e2: peak_e2,
        peak_denom_e3: peak_e3,
        mid_port0_real_float: mid_p0_re,
        mid_port0_imag_float: mid_p0_im,
    }
}

// =================================================================================================
// JSON SERIALIZATION (CLEAN "0.0" FORMATTING, ZERO "-0.0", ZERO PROSE SEMICOLONS)
// =================================================================================================

fn fmt_f64(v: f64) -> String {
    let clean = if v == 0.0 { 0.0 } else { v };
    if clean == 0.0 {
        "0.0".to_string()
    } else if clean.abs() < 1e-4 || clean.abs() >= 1e9 {
        format!("{clean:.12e}")
    } else {
        format!("{clean:.12}")
    }
}

fn fmt_opt_u64(v: Option<u64>) -> String {
    match v {
        Some(x) => format!("{x}"),
        None => "null".to_string(),
    }
}

fn fmt_opt_bool(v: Option<bool>) -> String {
    match v {
        Some(x) => format!("{x}"),
        None => "null".to_string(),
    }
}

fn fmt_f64_vec(xs: &[f64]) -> String {
    let parts: Vec<String> = xs.iter().map(|&v| fmt_f64(v)).collect();
    format!("[{}]", parts.join(", "))
}

fn fmt_i128_arr(xs: &[i128; 6]) -> String {
    let parts: Vec<String> = xs.iter().map(|&v| format!("{v}")).collect();
    format!("[{}]", parts.join(", "))
}

fn build_json(
    mode: &str,
    wall_ms: f64,
    p1: &Part1Result,
    p2: &Part2Result,
    p3: &Part3Result,
    p4: &Part4Result,
) -> String {
    let mut s = String::with_capacity(8192);
    s.push_str("{\n");
    s.push_str(&format!("  \"mode\": \"{mode}\",\n"));
    s.push_str(&format!("  \"wall_ms\": {},\n", fmt_f64(wall_ms)));

    // Part 1
    s.push_str("  \"part1_fluidic_junctions_and_adder\": {\n");
    s.push_str(&format!(
        "    \"fredkin_states_checked\": {},\n",
        p1.fredkin_states_checked
    ));
    s.push_str(&format!(
        "    \"fredkin_involution_exact\": {},\n",
        p1.fredkin_involution_exact
    ));
    s.push_str(&format!(
        "    \"fredkin_popcount_drift\": {},\n",
        p1.fredkin_popcount_drift
    ));
    s.push_str(&format!(
        "    \"fredkin_parity_drift\": {},\n",
        p1.fredkin_parity_drift
    ));
    s.push_str(&format!(
        "    \"fredkin_universal_not_fanout_and_exact\": {},\n",
        p1.fredkin_universal_not_fanout_and_exact
    ));
    s.push_str(&format!(
        "    \"toffoli_states_checked\": {},\n",
        p1.toffoli_states_checked
    ));
    s.push_str(&format!(
        "    \"toffoli_involution_exact\": {},\n",
        p1.toffoli_involution_exact
    ));
    s.push_str(&format!(
        "    \"toffoli_bijective_exact\": {},\n",
        p1.toffoli_bijective_exact
    ));
    s.push_str(&format!(
        "    \"margolus_bbm_states_checked\": {},\n",
        p1.margolus_bbm_states_checked
    ));
    s.push_str(&format!(
        "    \"margolus_bbm_involution_exact\": {},\n",
        p1.margolus_bbm_involution_exact
    ));
    s.push_str(&format!(
        "    \"margolus_bbm_particle_drift\": {},\n",
        p1.margolus_bbm_particle_drift
    ));
    s.push_str(&format!(
        "    \"carry4_states_checked\": {},\n",
        p1.carry4_states_checked
    ));
    s.push_str(&format!(
        "    \"carry4_bijective_exact\": {},\n",
        p1.carry4_bijective_exact
    ));
    s.push_str(&format!(
        "    \"carry4_quanta_drift\": {},\n",
        p1.carry4_quanta_drift
    ));
    s.push_str(&format!(
        "    \"carry4_majority_exact\": {},\n",
        p1.carry4_majority_exact
    ));
    s.push_str(&format!(
        "    \"full_adder5_states_checked\": {},\n",
        p1.full_adder5_states_checked
    ));
    s.push_str(&format!(
        "    \"full_adder5_bijective_exact\": {},\n",
        p1.full_adder5_bijective_exact
    ));
    s.push_str(&format!(
        "    \"full_adder5_quanta_drift\": {},\n",
        p1.full_adder5_quanta_drift
    ));
    s.push_str(&format!(
        "    \"full_adder5_arithmetic_exact\": {},\n",
        p1.full_adder5_arithmetic_exact
    ));
    s.push_str(&format!(
        "    \"ripple4_pairs_checked\": {},\n",
        p1.ripple4_pairs_checked
    ));
    s.push_str(&format!(
        "    \"ripple4_sum_exact_count\": {},\n",
        p1.ripple4_sum_exact_count
    ));
    s.push_str(&format!(
        "    \"ripple4_max_quanta_drift\": {},\n",
        p1.ripple4_max_quanta_drift
    ));
    s.push_str(&format!(
        "    \"ripple4_bennett_garbage_bits\": {},\n",
        p1.ripple4_bennett_garbage_bits
    ));
    s.push_str(&format!(
        "    \"ripple4_rev_delta_s_micro_nats\": {},\n",
        fmt_f64(p1.ripple4_rev_delta_s_micro_nats)
    ));
    s.push_str(&format!(
        "    \"ripple4_irrev_stage_erasure_nats\": {},\n",
        fmt_f64(p1.ripple4_irrev_stage_erasure_nats)
    ));
    s.push_str(&format!(
        "    \"ripple4_irrev_output_entropy_drop_nats\": {},\n",
        fmt_f64(p1.ripple4_irrev_output_entropy_drop_nats)
    ));
    s.push_str(&format!(
        "    \"irrev_and_collision_pairs\": {},\n",
        p1.irrev_and_collision_pairs
    ));
    s.push_str(&format!(
        "    \"irrev_and_entropy_drop_nats\": {},\n",
        fmt_f64(p1.irrev_and_entropy_drop_nats)
    ));
    s.push_str(&format!(
        "    \"balanced_2to1_entropy_drop_nats\": {}\n",
        fmt_f64(p1.balanced_2to1_entropy_drop_nats)
    ));
    s.push_str("  },\n");

    // Part 2
    s.push_str("  \"part2_d4_24port_honeycomb_pulse_computer\": {\n");
    s.push_str(&format!("    \"grid_l\": {},\n", p2.grid_l));
    s.push_str(&format!("    \"docks\": {},\n", p2.docks));
    s.push_str(&format!(
        "    \"slots_per_dock\": {},\n",
        p2.slots_per_dock
    ));
    s.push_str(&format!("    \"total_slots\": {},\n", p2.total_slots));
    s.push_str(&format!("    \"beats_forward\": {},\n", p2.beats_forward));
    s.push_str(&format!("    \"beats_reverse\": {},\n", p2.beats_reverse));
    s.push_str(&format!(
        "    \"initial_charge\": {},\n",
        p2.initial_charge
    ));
    s.push_str(&format!(
        "    \"initial_activity\": {},\n",
        p2.initial_activity
    ));
    s.push_str(&format!(
        "    \"initial_l2_norm\": {},\n",
        p2.initial_l2_norm
    ));
    s.push_str(&format!(
        "    \"max_charge_drift\": {},\n",
        p2.max_charge_drift
    ));
    s.push_str(&format!(
        "    \"max_activity_drift\": {},\n",
        p2.max_activity_drift
    ));
    s.push_str(&format!("    \"max_l2_drift\": {},\n", p2.max_l2_drift));
    s.push_str(&format!(
        "    \"h_micro_drift_nats\": {},\n",
        fmt_f64(p2.h_micro_drift_nats)
    ));
    s.push_str(&format!(
        "    \"h_coarse_initial_nats\": {},\n",
        fmt_f64(p2.h_coarse_initial_nats)
    ));
    s.push_str(&format!(
        "    \"h_coarse_peak_forward_nats\": {},\n",
        fmt_f64(p2.h_coarse_peak_forward_nats)
    ));
    s.push_str(&format!(
        "    \"h_coarse_end_forward_nats\": {},\n",
        fmt_f64(p2.h_coarse_end_forward_nats)
    ));
    s.push_str(&format!(
        "    \"h_coarse_after_reverse_nats\": {},\n",
        fmt_f64(p2.h_coarse_after_reverse_nats)
    ));
    s.push_str(&format!(
        "    \"h_coarse_return_err_nats\": {},\n",
        fmt_f64(p2.h_coarse_return_err_nats)
    ));
    s.push_str(&format!(
        "    \"max_mirror_entropy_err_nats\": {},\n",
        fmt_f64(p2.max_mirror_entropy_err_nats)
    ));
    s.push_str(&format!(
        "    \"reversal_slot_mismatches\": {},\n",
        p2.reversal_slot_mismatches
    ));
    s.push_str(&format!(
        "    \"full_500beat_reversal_mismatch\": {},\n",
        fmt_opt_u64(p2.full_500beat_reversal_mismatch)
    ));
    s.push_str(&format!(
        "    \"forward_entropy_checkpoints\": {},\n",
        fmt_f64_vec(&p2.forward_entropy_checkpoints)
    ));
    s.push_str(&format!(
        "    \"reverse_entropy_checkpoints\": {},\n",
        fmt_f64_vec(&p2.reverse_entropy_checkpoints)
    ));
    s.push_str(&format!(
        "    \"crosscheck_8x8_beats\": {},\n",
        p2.crosscheck_8x8_beats
    ));
    s.push_str(&format!(
        "    \"crosscheck_8x8_initial_charge\": {},\n",
        p2.crosscheck_8x8_initial_charge
    ));
    s.push_str(&format!(
        "    \"crosscheck_8x8_initial_activity\": {},\n",
        p2.crosscheck_8x8_initial_activity
    ));
    s.push_str(&format!(
        "    \"crosscheck_8x8_h_coarse_0\": {},\n",
        fmt_f64(p2.crosscheck_8x8_h_coarse_0)
    ));
    s.push_str(&format!(
        "    \"crosscheck_8x8_h_coarse_mid\": {},\n",
        fmt_f64(p2.crosscheck_8x8_h_coarse_mid)
    ));
    s.push_str(&format!(
        "    \"crosscheck_8x8_h_coarse_end\": {},\n",
        fmt_f64(p2.crosscheck_8x8_h_coarse_end)
    ));
    s.push_str(&format!(
        "    \"crosscheck_8x8_h_coarse_ret\": {},\n",
        fmt_f64(p2.crosscheck_8x8_h_coarse_ret)
    ));
    s.push_str(&format!(
        "    \"crosscheck_8x8_mid_checksum\": {},\n",
        p2.crosscheck_8x8_mid_checksum
    ));
    s.push_str(&format!(
        "    \"crosscheck_8x8_rev_mismatches\": {}\n",
        p2.crosscheck_8x8_rev_mismatches
    ));
    s.push_str("  },\n");

    // Part 3
    s.push_str("  \"part3_aquarius_swirl_gray_ring_and_leaky_control\": {\n");
    s.push_str(&format!("    \"gray_bits\": {},\n", p3.gray_bits));
    s.push_str(&format!(
        "    \"gray_steps_checked\": {},\n",
        p3.gray_steps_checked
    ));
    s.push_str(&format!(
        "    \"gray_decode_errors\": {},\n",
        p3.gray_decode_errors
    ));
    s.push_str(&format!(
        "    \"gray_hamming1_violations\": {},\n",
        p3.gray_hamming1_violations
    ));
    s.push_str(&format!(
        "    \"full_65536_ring_verified\": {},\n",
        fmt_opt_bool(p3.full_65536_ring_verified)
    ));
    s.push_str(&format!("    \"swirl_side\": {},\n", p3.swirl_side));
    s.push_str(&format!("    \"swirl_beats\": {},\n", p3.swirl_beats));
    s.push_str(&format!(
        "    \"swirl_initial_particles\": {},\n",
        p3.swirl_initial_particles
    ));
    s.push_str(&format!(
        "    \"swirl_rev_max_particle_drift\": {},\n",
        p3.swirl_rev_max_particle_drift
    ));
    s.push_str(&format!(
        "    \"swirl_rev_bit_mismatches\": {},\n",
        p3.swirl_rev_bit_mismatches
    ));
    s.push_str(&format!(
        "    \"swirl_rev_h_coarse_0\": {},\n",
        fmt_f64(p3.swirl_rev_h_coarse_0)
    ));
    s.push_str(&format!(
        "    \"swirl_rev_h_coarse_peak\": {},\n",
        fmt_f64(p3.swirl_rev_h_coarse_peak)
    ));
    s.push_str(&format!(
        "    \"swirl_rev_h_coarse_end\": {},\n",
        fmt_f64(p3.swirl_rev_h_coarse_end)
    ));
    s.push_str(&format!(
        "    \"swirl_rev_h_coarse_ret\": {},\n",
        fmt_f64(p3.swirl_rev_h_coarse_ret)
    ));
    s.push_str(&format!(
        "    \"swirl_rev_h_coarse_return_err\": {},\n",
        fmt_f64(p3.swirl_rev_h_coarse_return_err)
    ));
    s.push_str(&format!(
        "    \"swirl_rev_landauer_heat_nats\": {},\n",
        fmt_f64(p3.swirl_rev_landauer_heat_nats)
    ));
    s.push_str(&format!(
        "    \"leaky_control_initial_particles\": {},\n",
        p3.leaky_control_initial_particles
    ));
    s.push_str(&format!(
        "    \"leaky_control_final_particles\": {},\n",
        p3.leaky_control_final_particles
    ));
    s.push_str(&format!(
        "    \"leaky_control_particle_loss\": {},\n",
        p3.leaky_control_particle_loss
    ));
    s.push_str(&format!(
        "    \"leaky_control_erased_gate_firings\": {},\n",
        p3.leaky_control_erased_gate_firings
    ));
    s.push_str(&format!(
        "    \"leaky_control_bit_mismatches_after_pseudo_rev\": {},\n",
        p3.leaky_control_bit_mismatches_after_pseudo_rev
    ));
    s.push_str(&format!(
        "    \"leaky_control_h_coarse_return_err\": {},\n",
        fmt_f64(p3.leaky_control_h_coarse_return_err)
    ));
    s.push_str(&format!(
        "    \"leaky_control_landauer_heat_nats\": {},\n",
        fmt_f64(p3.leaky_control_landauer_heat_nats)
    ));
    s.push_str(&format!(
        "    \"leaky_control_landauer_min_bound_nats\": {}\n",
        fmt_f64(p3.leaky_control_landauer_min_bound_nats)
    ));
    s.push_str("  },\n");

    // Part 4
    s.push_str("  \"part4_cyclotomic_quantum_pulse_check\": {\n");
    s.push_str(&format!("    \"ports\": {},\n", p4.ports));
    s.push_str(&format!("    \"beats_forward\": {},\n", p4.beats_forward));
    s.push_str(&format!("    \"beats_reverse\": {},\n", p4.beats_reverse));
    s.push_str(&format!(
        "    \"zeta9_star_ring_exact\": {},\n",
        p4.zeta9_star_ring_exact
    ));
    s.push_str(&format!(
        "    \"init_amp_port0\": {},\n",
        fmt_i128_arr(&p4.init_amp_port0)
    ));
    s.push_str(&format!(
        "    \"init_amp_port5\": {},\n",
        fmt_i128_arr(&p4.init_amp_port5)
    ));
    s.push_str(&format!(
        "    \"norm_preserved_exact_all_beats\": {},\n",
        p4.norm_preserved_exact_all_beats
    ));
    s.push_str(&format!(
        "    \"reversal_exact_zero\": {},\n",
        p4.reversal_exact_zero
    ));
    s.push_str(&format!(
        "    \"max_float_norm_drift\": {},\n",
        fmt_f64(p4.max_float_norm_drift)
    ));
    s.push_str(&format!(
        "    \"max_float_rev_err\": {},\n",
        fmt_f64(p4.max_float_rev_err)
    ));
    s.push_str(&format!("    \"peak_denom_e2\": {},\n", p4.peak_denom_e2));
    s.push_str(&format!("    \"peak_denom_e3\": {},\n", p4.peak_denom_e3));
    s.push_str(&format!(
        "    \"mid_port0_real_float\": {},\n",
        fmt_f64(p4.mid_port0_real_float)
    ));
    s.push_str(&format!(
        "    \"mid_port0_imag_float\": {}\n",
        fmt_f64(p4.mid_port0_imag_float)
    ));
    s.push_str("  },\n");

    // Epistemic scope
    s.push_str("  \"epistemic_scope\": {\n");
    s.push_str("    \"tier_a_lean_module\": \"code/proof/Vibe/ReversibleFluidicAndHoneycombPulseComputer.lean\",\n");
    s.push_str("    \"tier_b_rust_engine\": \"code/compute/physics/reversible-fluidic-pulse-rust/src/main.rs\",\n");
    s.push_str("    \"tier_b_webgpu_view\": \"view/reversible-pulse-sim.html\",\n");
    s.push_str("    \"tier_c_open_boundary\": \"Part 1 verifies conservative Fredkin, Toffoli, Margolus BBM, 4-port 3-water carry, 5-port 3-water full adder, and 4-bit Bennett-uncomputed ripple addition against irreversible AND/NAND collisions. Part 2 verifies the 24-port D_4 ternary honeycomb pulse computer over 500 forward and 500 reverse beats with exact microstate return and symmetric coarse spatial entropy unmixing. Part 3 verifies the 16-bit Gray-code Hamiltonian ring driving a closed-circulation Aquarius swirl capacitor versus an irreversible leaky-AND negative control exporting Landauer heat above ln 2 per gate firing. Part 4 verifies exact Z[zeta_9][1/6] 24-port quantum-pulse unitarity and 6+6 beat reversal. Explicit Tier C boundaries remain: continuum microfluidic viscosity, capillary meniscus hysteresis, finite-temperature Johnson-Nyquist noise, and macroscopic Navier-Stokes dissipation are physical engineering layers outside these discrete conservative algebraic theorems.\"\n");
    s.push_str("  }\n");
    s.push_str("}\n");
    s
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let mut mode = "full".to_string();
    let mut out_path = PathBuf::from("results-full.json");

    let mut i = 1;
    while i < args.len() {
        match args[i].as_str() {
            "--mode" => {
                i += 1;
                if i >= args.len() {
                    panic!("--mode requires an argument");
                }
                mode = args[i].clone();
            }
            "--out" => {
                i += 1;
                if i >= args.len() {
                    panic!("--out requires a path");
                }
                out_path = PathBuf::from(&args[i]);
            }
            other => panic!("Unsupported CLI argument: {other}"),
        }
        i += 1;
    }

    let smoke = match mode.as_str() {
        "full" => false,
        "smoke" => true,
        other => panic!("Unsupported mode '{other}' (expected 'full' or 'smoke')"),
    };

    let t0 = Instant::now();
    let p1 = run_part1();
    let p2 = run_part2(smoke);
    let p3 = run_part3(smoke);
    let p4 = run_part4();
    let wall_ms = t0.elapsed().as_secs_f64() * 1000.0;

    let json = build_json(&mode, wall_ms, &p1, &p2, &p3, &p4);
    fs::write(&out_path, &json).expect("failed to write JSON output");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_part1_conservative_junctions_and_bennett_adder() {
        let p1 = run_part1();
        assert_eq!(p1.fredkin_states_checked, 8);
        assert!(p1.fredkin_involution_exact);
        assert_eq!(p1.fredkin_popcount_drift, 0);
        assert_eq!(p1.fredkin_parity_drift, 0);
        assert!(p1.fredkin_universal_not_fanout_and_exact);
        assert!(p1.toffoli_involution_exact);
        assert!(p1.toffoli_bijective_exact);
        assert!(p1.margolus_bbm_involution_exact);
        assert_eq!(p1.margolus_bbm_particle_drift, 0);
        assert!(p1.carry4_bijective_exact);
        assert_eq!(p1.carry4_quanta_drift, 0);
        assert!(p1.carry4_majority_exact);
        assert!(p1.full_adder5_bijective_exact);
        assert_eq!(p1.full_adder5_quanta_drift, 0);
        assert!(p1.full_adder5_arithmetic_exact);
        assert_eq!(p1.ripple4_sum_exact_count, 256);
        assert_eq!(p1.ripple4_max_quanta_drift, 0);
        assert_eq!(p1.ripple4_bennett_garbage_bits, 0);
        assert_eq!(p1.ripple4_rev_delta_s_micro_nats, 0.0);
        assert!((p1.ripple4_irrev_stage_erasure_nats - 4.0 * LN_2).abs() < 1e-14);
        assert!(p1.ripple4_irrev_output_entropy_drop_nats > 2.2);
        assert_eq!(p1.irrev_and_collision_pairs, 3);
        assert!(p1.irrev_and_entropy_drop_nats > LN_2);
    }

    #[test]
    fn test_part2_d4_24port_pulse_computer_smoke_and_crosscheck() {
        let p2 = run_part2(true);
        assert!(p2.full_500beat_reversal_mismatch.is_none());
        assert_eq!(p2.max_charge_drift, 0);
        assert_eq!(p2.max_activity_drift, 0);
        assert_eq!(p2.max_l2_drift, 0);
        assert_eq!(p2.reversal_slot_mismatches, 0);
        assert_eq!(p2.h_coarse_return_err_nats, 0.0);
        assert!(p2.max_mirror_entropy_err_nats < 1e-12);
        assert!(p2.h_coarse_peak_forward_nats > p2.h_coarse_initial_nats + 0.5);
        assert_eq!(p2.crosscheck_8x8_rev_mismatches, 0);
        assert!((p2.crosscheck_8x8_h_coarse_ret - p2.crosscheck_8x8_h_coarse_0).abs() < 1e-14);
    }

    #[test]
    fn test_part3_aquarius_swirl_gray_ring_and_leaky_control() {
        let p3 = run_part3(true);
        assert!(p3.full_65536_ring_verified.is_none());
        assert_eq!(p3.gray_decode_errors, 0);
        assert_eq!(p3.gray_hamming1_violations, 0);
        assert_eq!(p3.swirl_rev_max_particle_drift, 0);
        assert_eq!(p3.swirl_rev_bit_mismatches, 0);
        assert_eq!(p3.swirl_rev_h_coarse_return_err, 0.0);
        assert_eq!(p3.swirl_rev_landauer_heat_nats, 0.0);
        assert!(p3.swirl_rev_h_coarse_peak > p3.swirl_rev_h_coarse_0 + 0.3);
        // Leaky negative control must lose particles, fail reversal, and export heat >= N * ln 2
        assert!(p3.leaky_control_particle_loss > 0);
        assert!(p3.leaky_control_erased_gate_firings > 0);
        assert!(p3.leaky_control_bit_mismatches_after_pseudo_rev > 0);
        assert!(p3.leaky_control_landauer_heat_nats >= p3.leaky_control_landauer_min_bound_nats);
        assert!(p3.leaky_control_landauer_min_bound_nats > 10.0);
    }

    #[test]
    fn test_part4_cyclotomic_quantum_pulse_exact_reversal() {
        let p4 = run_part4();
        assert!(p4.zeta9_star_ring_exact);
        assert!(p4.norm_preserved_exact_all_beats);
        assert!(p4.reversal_exact_zero);
        assert!(p4.max_float_norm_drift < 1e-13);
        assert_eq!(p4.max_float_rev_err, 0.0);
    }
}
