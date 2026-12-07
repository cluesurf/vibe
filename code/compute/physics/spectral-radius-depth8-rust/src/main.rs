use std::collections::HashMap;
use std::time::Instant;

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
];

const N_C: usize = 217;
const ALL24: u32 = (1u32 << 24) - 1;

#[inline]
fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
}

#[inline]
fn perm_mask(perm: &[u8; 24], mut mask: u32) -> u32 {
    let mut out = 0u32;
    while mask != 0 {
        let bit = mask.trailing_zeros() as usize;
        out |= 1u32 << perm[bit];
        mask &= mask - 1;
    }
    out
}

struct Gamma24 {
    adj_mask: [u32; 24],
    wf4: Vec<[u8; 24]>,
    wf4_mul: Vec<u16>,
    wf4_inv: Vec<u16>,
    cliques: Vec<u32>,
    csize: Vec<u8>,
    c2id: HashMap<u32, usize>,
    allowed_next: [u32; N_C], // bits that do NOT commute with all of clique (and not in clique): i.e. valid NEXT block elements
    prev_c: Vec<Vec<usize>>,  // cliques c_prev that can precede c (i.e. c is a subset of allowed_next[c_prev])
    next_c: Vec<Vec<usize>>,
    perm_c: Vec<u8>,          // 1152 * N_C
    comm_all: [u32; N_C],     // bits commuting with ALL elements of clique[i]
}

fn build_gamma24() -> Gamma24 {
    let mut adj_mask = [0u32; 24];
    for a in 0..24 {
        for b in 0..24 {
            if dot4(D4_ROOTS[a], D4_ROOTS[b]) == 1 {
                adj_mask[a] |= 1u32 << b;
            }
        }
    }
    let simple_roots: [[i32; 4]; 4] = [
        [0, 1, -1, 0],
        [0, 0, 1, -1],
        [0, 0, 0, 1],
        [1, -1, -1, -1],
    ];
    let mut gens = Vec::with_capacity(4);
    for alpha in simple_roots {
        let aa = dot4(alpha, alpha);
        let mut perm = [0u8; 24];
        for s in 0..24 {
            let v = D4_ROOTS[s];
            let two_va = 2 * dot4(v, alpha);
            let mut img = [0i32; 4];
            for c in 0..4 {
                img[c] = v[c] - (two_va * alpha[c]) / aa;
            }
            perm[s] = D4_ROOTS.iter().position(|&o| o == img).unwrap() as u8;
        }
        gens.push(perm);
    }
    let mut id = [0u8; 24];
    for i in 0..24 { id[i] = i as u8; }
    let mut wf4 = vec![id];
    let mut p2i = HashMap::with_capacity(2048);
    p2i.insert(id, 0u16);
    let mut head = 0;
    while head < wf4.len() {
        let cur = wf4[head];
        head += 1;
        for g in &gens {
            let mut nxt = [0u8; 24];
            for i in 0..24 { nxt[i] = g[cur[i] as usize]; }
            if !p2i.contains_key(&nxt) {
                let idx = wf4.len() as u16;
                p2i.insert(nxt, idx);
                wf4.push(nxt);
            }
        }
    }
    assert_eq!(wf4.len(), 1152);
    let mut wf4_mul = vec![0u16; 1152 * 1152];
    let mut wf4_inv = vec![0u16; 1152];
    for p in 0..1152 {
        for q in 0..1152 {
            let mut prod = [0u8; 24];
            for i in 0..24 { prod[i] = wf4[p][wf4[q][i] as usize]; }
            let idx = p2i[&prod];
            wf4_mul[p * 1152 + q] = idx;
            if idx == 0 { wf4_inv[p] = q as u16; }
        }
    }
    let mut cliques = vec![0u32];
    let mut csize = vec![0u8];
    let mut c2id = HashMap::new();
    c2id.insert(0u32, 0usize);
    for a in 0..24 {
        let m = 1u32 << a;
        c2id.insert(m, cliques.len());
        cliques.push(m);
        csize.push(1);
    }
    for a in 0..24 {
        for b in (a + 1)..24 {
            if (adj_mask[a] >> b) & 1 != 0 {
                let m = (1u32 << a) | (1u32 << b);
                c2id.insert(m, cliques.len());
                cliques.push(m);
                csize.push(2);
            }
        }
    }
    for a in 0..24 {
        for b in (a + 1)..24 {
            if (adj_mask[a] >> b) & 1 == 0 { continue; }
            for c in (b + 1)..24 {
                if ((adj_mask[a] >> c) & 1 != 0) && ((adj_mask[b] >> c) & 1 != 0) {
                    let m = (1u32 << a) | (1u32 << b) | (1u32 << c);
                    c2id.insert(m, cliques.len());
                    cliques.push(m);
                    csize.push(3);
                }
            }
        }
    }
    assert_eq!(cliques.len(), N_C);
    let mut allowed_next = [0u32; N_C];
    let mut comm_all = [ALL24; N_C];
    let mut next_c = vec![Vec::new(); N_C];
    let mut prev_c = vec![Vec::new(); N_C];
    for i in 1..N_C {
        let c = cliques[i];
        let mut comm = ALL24;
        let mut cm = c;
        while cm != 0 {
            let a = cm.trailing_zeros() as usize;
            comm &= adj_mask[a];
            cm &= cm - 1;
        }
        comm_all[i] = comm;
        let f = ALL24 & !(c | comm);
        allowed_next[i] = f;
        for j in 1..N_C {
            if (cliques[j] & f) == cliques[j] {
                next_c[i].push(j);
                prev_c[j].push(i);
            }
        }
    }
    let mut perm_c = vec![0u8; 1152 * N_C];
    for pi in 0..1152 {
        for cid in 0..N_C {
            perm_c[pi * N_C + cid] = c2id[&perm_mask(&wf4[pi], cliques[cid])] as u8;
        }
    }
    Gamma24 { adj_mask, wf4, wf4_mul, wf4_inv, cliques, csize, c2id, allowed_next, prev_c, next_c, perm_c, comm_all }
}

// Compute right-to-left Cartier-Foata normal form of a word given as cliques [c_{m-1}, ..., c_0] (left-to-right),
// after right-multiplying by b not in c_0!
// NOTE: Right-to-left CF normal form: x = C_{L-1} ... C_1 C_0 where C_0 = last-letters(x),
// C_1 = last-letters(x C_0^{-1}), etc.
// Valid CF condition for right-to-left: every letter in C_{i+1} fails to commute with at least one letter in C_i!
// That means C_{i+1} is a subset of allowed_next[C_i] (wait: in right-to-left, C_i is to the RIGHT of C_{i+1},
// so C_{i+1} is in next_c[C_i]!).
fn test_cf_upper(g: &Gamma24, depth_blocks: usize) {
    let t0 = Instant::now();
    // Canonicalize sequence of length <= depth_blocks: [c_0, c_1, ..., c_{len-1}] where c_0 = C_0(x) (rightmost!),
    // c_1 = C_1(x), ..., c_{len-1} = C_{len-1}(x), with each c_{i+1} in next_c[c_i] (every letter of c_{i+1} fails to commute with some letter of c_i).
    // Note: if len < depth_blocks, word has exact length len (terminated at origin e!).
    // If len == depth_blocks, we have a suffix of depth_blocks blocks; we also track `exact: bool`? Even simpler:
    // encode state as [u8; 4] of cids (0 = empty/origin). `exact` is true iff last slot == 0 (for len < depth_blocks);
    // for len == depth_blocks we allow arbitrary prefix before c_{m-1} (which also covers exact len == depth_blocks!).
    let canon_seq = |seq: &[u8]| -> ([u8; 4], u16) {
        let mut best = [255u8; 4];
        let mut best_p = 0u16;
        for pi in 0..1152u16 {
            let mut cur = [0u8; 4];
            for i in 0..seq.len() {
                cur[i] = g.perm_c[(pi as usize) * N_C + (seq[i] as usize)];
            }
            if cur < best {
                best = cur;
                best_p = pi;
            }
        }
        (best, best_p)
    };

    // Enumerate all reachable W(F_4)-orbits of CF sequences of length 0..=depth_blocks
    // Actually we can build directly by depth!
    let mut states: Vec<[u8; 4]> = Vec::new();
    let mut s2id: HashMap<[u8; 4], usize> = HashMap::new();
    let mut stabs: Vec<Vec<u16>> = Vec::new();

    // len = 0
    states.push([0, 0, 0, 0]);
    s2id.insert([0, 0, 0, 0], 0);
    stabs.push((0..1152u16).collect());

    let mut level_start = 0usize;
    for d in 1..=depth_blocks {
        let level_end = states.len();
        for sid in level_start..level_end {
            let st = states[sid];
            let stab = stabs[sid].clone();
            let cands: Vec<usize> = if d == 1 {
                (1..N_C).collect()
            } else {
                g.next_c[st[d - 2] as usize].clone()
            };
            let mut seen_local = HashMap::new();
            for c_next in cands {
                let mut min_c = 255u8;
                for &pi in &stab {
                    let pc = g.perm_c[(pi as usize) * N_C + c_next];
                    if pc < min_c { min_c = pc; }
                }
                if seen_local.contains_key(&min_c) { continue; }
                seen_local.insert(min_c, true);
                let mut nst = st;
                nst[d - 1] = min_c;
                let (c_key, _) = canon_seq(&nst[..d]);
                if !s2id.contains_key(&c_key) {
                    let nid = states.len();
                    s2id.insert(c_key, nid);
                    states.push(c_key);
                    let mut nstab = Vec::new();
                    for pi in 0..1152u16 {
                        let mut ok = true;
                        for i in 0..d {
                            if g.perm_c[(pi as usize) * N_C + (c_key[i] as usize)] != c_key[i] {
                                ok = false; break;
                            }
                        }
                        if ok { nstab.push(pi); }
                    }
                    stabs.push(nstab);
                }
            }
        }
        level_start = level_end;
    }
    let n_st = states.len();
    println!("[CF_{}] states = {} ({:.3}s)", depth_blocks, n_st, t0.elapsed().as_secs_f64());

    // Build flags (u, a) for u > 0, a in C_0(u) modulo stab(u)
    let mut flag_of_ua: Vec<[u32; 24]> = vec![[u32::MAX; 24]; n_st];
    let mut b_flags: Vec<Vec<(usize, u8)>> = vec![Vec::new(); n_st]; // (fid, mult)
    let mut owner: Vec<usize> = Vec::new();
    let mut d_mult: Vec<u8> = Vec::new();
    for u in 1..n_st {
        let c0 = g.cliques[states[u][0] as usize];
        let mut rem = c0;
        while rem != 0 {
            let a = rem.trailing_zeros() as usize;
            let mut orb = 0u32;
            for &pi in &stabs[u] {
                orb |= 1u32 << g.wf4[pi as usize][a];
            }
            let fid = owner.len();
            let mut m = 0u8;
            let mut om = orb;
            while om != 0 {
                let x = om.trailing_zeros() as usize;
                flag_of_ua[u][x] = fid as u32;
                m += 1;
                om &= om - 1;
            }
            owner.push(u);
            d_mult.push(m);
            b_flags[u].push((fid, m));
            rem &= !orb;
        }
    }
    let n_flags = owner.len();
    println!("[CF_{}] flags = {}", depth_blocks, n_flags);

    // For each state u and each upward letter b not in C_0(u), compute the EXACT set of possible next flags!
    // Right-multiplying x = ... C_{m-1} ... C_1 C_0 by b:
    // Let's push b from right to left? No:
    // C_0' = {b} U (C_0 & Adj[b]).
    // R_0 = C_0 \ (C_0 & Adj[b]).
    // If R_0 == 0: C_0' = {b} U C_0, and C_1' = C_1, C_2' = C_2, ... EXACT!
    // If (C_0 & Adj[b]) == 0: C_0' = {b}, C_1' = C_0, C_2' = C_1, ..., C_{m-1}' = C_{m-2} EXACT!
    // Otherwise (A_0 = C_0 & Adj[b] != 0 and R_0 != 0):
    //   Now we need the CF normal form of (... C_{m-1} ... C_2 C_1) * R_0!
    //   Wait: at step i = 1..m-1, we have a trailing clique R_{i-1} (non-empty) and the block C_i to its left.
    //   Which letters of C_i can slide to the right past R_{i-1} to join R_{i-1}?
    //   EXACTLY S_i = C_i & comm_all[R_{i-1}]!
    //   Then C_i' = R_{i-1} | S_i (guaranteed a clique because C_i is a clique, R_{i-1} is a clique, and S_i commutes with all of R_{i-1}!).
    //   And the new remainder from C_i is R_i = C_i \ S_i!
    //   - If S_i == 0: NOTHING slid from C_i, so C_i' = R_{i-1}, and C_{i+1}' = C_i, C_{i+2}' = C_{i+1}, ... STOP! EXACT!
    //   - If R_i == 0: ALL of C_i slid into C_i', so C_i' = R_{i-1} | C_i, and C_{i+1}' = C_{i+1}, ... WAIT:
    //     Can letters of C_{i+1} now slide into C_i'?!
    //     NO! Because C_i' CONTAINS ALL of C_i, and every letter of C_{i+1} ALREADY failed to commute with some letter of C_i!
    //     So if R_i == 0, STOP! C_{j}' = C_j for all j > i! EXACT!
    //   - ONLY if S_i != 0 AND R_i != 0 do we continue to i + 1 with remainder R_i!
    //   - If we reach the boundary i = depth_blocks (so state u had depth_blocks blocks, AND S_{m-1} != 0 AND R_{m-1} != 0):
    //     Then C_{m-1}' = R_{m-1} | S_m where S_m is ANY clique (possibly empty!) contained in
    //     allowed_next[C_{m-1}] & comm_all[R_{m-1}]!
    //     (Wait: since every letter of C_m must be in allowed_next[C_{m-1}], any subset S_m of C_m that commutes with R_{m-1}
    //      is a clique contained in allowed_next[C_{m-1}] & comm_all[R_{m-1}]!)
    //     Wait: is S_m = 0 always valid too? Yes!

    let mut up_choices: Vec<Vec<Vec<usize>>> = vec![Vec::new(); n_st]; // for state u: list of 24-k(u) terms, each term is Vec<flag_id> (len 1 if exact!)
    let mut n_exact_trans = 0usize;
    let mut n_uncert_trans = 0usize;
    let mut max_branch = 1usize;

    for u in 0..n_st {
        let st = states[u];
        let mut len = 0;
        while len < depth_blocks && st[len] != 0 { len += 1; }
        let c0_mask = g.cliques[st[0] as usize];
        for b in 0..24usize {
            if (c0_mask & (1u32 << b)) != 0 { continue; }
            let a0 = c0_mask & g.adj_mask[b];
            let r0 = c0_mask & !a0;
            let c0_new = (1u32 << b) | a0;
            let mut results: Vec<[u8; 4]> = Vec::new();
            if len == 0 {
                let mut res = [0u8; 4];
                res[0] = g.c2id[&c0_new] as u8;
                results.push(res);
            } else if r0 == 0 {
                // C_0' = c0_new, C_1.. = unchanged
                let mut res = st;
                res[0] = g.c2id[&c0_new] as u8;
                results.push(res);
            } else if a0 == 0 {
                // Shift right: C_0' = {b}, C_1' = C_0, ...
                let mut res = [0u8; 4];
                res[0] = g.c2id[&c0_new] as u8;
                for i in 1..depth_blocks {
                    res[i] = st[i - 1];
                }
                results.push(res);
            } else {
                // Partial slide!
                let mut res = [0u8; 4];
                res[0] = g.c2id[&c0_new] as u8;
                let mut rem = r0;
                let mut stopped = false;
                for i in 1..len {
                    let ci_mask = g.cliques[st[i] as usize];
                    let rem_id = g.c2id[&rem];
                    let s_i = ci_mask & g.comm_all[rem_id];
                    let r_i = ci_mask & !s_i;
                    res[i] = g.c2id[&(rem | s_i)] as u8;
                    if s_i == 0 {
                        // C_i stays as C_{i+1}, shift rest
                        for j in (i + 1)..depth_blocks {
                            res[j] = st[j - 1];
                        }
                        stopped = true;
                        break;
                    } else if r_i == 0 {
                        // All of C_i merged into res[i], so C_{i+1}.. stay in place (or shift left by 1!)
                        // Wait: C_{i+1} was to the left of C_i; now C_i merged into res[i], so C_{i+1} is immediately to the left of res[i]!
                        // Wait: could we need C_{depth_blocks} at slot depth_blocks - 1?
                        // YES! If len == depth_blocks, res[depth_blocks - 1] is now C_{depth_blocks}, which is UNKNOWN!
                        // Let's handle that carefully!
                        for j in (i + 1)..len {
                            res[j - 1] = res[j - 1]; // wait: res[i] already holds rem | C_i! So next block to left is st[i+1], which goes into res[i+1]!
                        }
                        // Wait: check indices!
                        // Original: ... st[i+1] | st[i] | rem | c0_new
                        // Merge:    ... st[i+1] | (st[i] U rem) | c0_new
                        // Look at block positions:
                        // res[0] = c0_new
                        // res[1..=i-1] filled
                        // res[i] = rem | st[i]
                        // Next block to left is st[i+1], which sits at index i+1!! NO SHIFT!!
                        for j in (i + 1)..depth_blocks {
                            res[j] = st[j];
                        }
                        stopped = true;
                        break;
                    } else {
                        rem = r_i;
                    }
                }
                if stopped {
                    results.push(res);
                } else if len < depth_blocks {
                    // Exact origin reached! Just put rem at res[len]!
                    res[len] = g.c2id[&rem] as u8;
                    results.push(res);
                } else {
                    // len == depth_blocks and we have a non-empty remainder `rem` left over from st[depth_blocks - 1]
                    // Wait: where does `rem` go?!
                    // Look: original was: ... C_m | st[m-1] | ... | st[1] | st[0]
                    // After step i = m-1: res[m-1] = rem_{m-2} | s_{m-1}, and rem = r_{m-1} is a sub-clique of st[m-1]
                    // sitting to the LEFT of res[m-1] — i.e., at block position m (which is DROPPED because we only keep 0..m-1)!!
                    // WAIT A SECOND!! CHECK THAT!!
                    // At i = 0: c0_new is res[0], rem = r0 (from st[0]).
                    // At i = 1: res[1] = r0 | s1, rem = r1 (from st[1]).
                    // ...
                    // At i = m - 1: res[m - 1] = r_{m-2} | s_{m-1}, rem = r_{m-1} (from st[m-1]), WHICH IS AT BLOCK INDEX m (OUTSIDE 0..m-1)!!
                    // SO `res[0..m-1]` IS ALREADY 100% DETERMINED EVEN WHEN r_{m-1} != 0!!
                    results.push(res);
                }
            }

            // Convert each result sequence + b into canonical flag_id
            let mut fids: Vec<usize> = Vec::new();
            for res in results {
                let mut rlen = 0;
                while rlen < depth_blocks && res[rlen] != 0 { rlen += 1; }
                let (ckey, pi) = canon_seq(&res[..rlen]);
                let vid = s2id[&ckey];
                let img_b = g.wf4[pi as usize][b] as usize;
                let fid = flag_of_ua[vid][img_b] as usize;
                if !fids.contains(&fid) {
                    fids.push(fid);
                }
            }
            if fids.len() == 1 { n_exact_trans += 1; } else { n_uncert_trans += 1; max_branch = max_branch.max(fids.len()); }
            up_choices[u].push(fids);
        }
    }
    println!("[CF_{}] transitions: exact={}, uncertain={}, max_branch={}", depth_blocks, n_exact_trans, n_uncert_trans, max_branch);

    // Solve nonlinear Perron-Frobenius!
    let mut theta = vec![0.0f64; n_flags];
    for u in 1..n_st {
        let sum_d: f64 = b_flags[u].iter().map(|&(_, m)| m as f64).sum();
        for &(fid, m) in &b_flags[u] {
            theta[fid] = m as f64 / sum_d;
        }
    }
    let mut bv = vec![6.0f64; n_st];
    let mut w = vec![1.0 / (n_st - 1) as f64; n_st];
    w[0] = 0.0;
    let mut f = vec![0.0f64; n_flags];
    let mut a_sum = vec![0.0f64; n_st];
    let mut den_d = vec![0.0f64; n_flags];
    let mut w_next = vec![0.0f64; n_st];
    let mut best_u = 24.0f64;
    let mut best_d = 0.0f64;
    for it in 0..800 {
        for e in 0..n_flags {
            f[e] = (d_mult[e] as f64 / theta[e]) / bv[owner[e]];
        }
        let mut max_s = 0.0f64;
        for u in 0..n_st {
            let mut a = 0.0;
            for ch in &up_choices[u] {
                let mut mx = 0.0f64;
                for &fid in ch {
                    if f[fid] > mx { mx = f[fid]; }
                }
                a += mx;
            }
            a_sum[u] = a;
            let sv = if u == 0 { a } else { a + bv[u] };
            if sv > max_s { max_s = sv; }
        }
        if max_s < best_u { best_u = max_s; }
        den_d.fill(0.0);
        for u in 1..n_st {
            let wu = w[u];
            if wu == 0.0 { continue; }
            for ch in &up_choices[u] {
                let mut best_fid = ch[0];
                let mut mx = f[best_fid];
                for &fid in &ch[1..] {
                    if f[fid] > mx { mx = f[fid]; best_fid = fid; }
                }
                den_d[best_fid] += wu;
            }
        }
        if it % 40 == 0 || it == 799 {
            let mut dual = 0.0;
            for e in 0..n_flags {
                let de = den_d[e];
                let nu = w[owner[e]] * (d_mult[e] as f64);
                if de > 0.0 && nu > 0.0 { dual += 2.0 * (nu * de).sqrt(); }
            }
            if dual > best_d { best_d = dual; }
            if best_u - best_d < 1e-10 { break; }
        }
        let mut sw = 0.0;
        for u in 1..n_st {
            let mut acc = 0.0;
            for &(fid, _) in &b_flags[u] {
                acc += den_d[fid] * f[fid];
            }
            w_next[u] = acc / bv[u];
            sw += w_next[u];
        }
        if sw > 0.0 {
            for u in 1..n_st { w[u] = 0.5 * w[u] + 0.5 * (w_next[u] / sw); }
        }
        for u in 1..n_st { bv[u] = 0.5 * bv[u] + 0.5 * (max_s - a_sum[u]); }
        let mut wa = 0.0; let mut wb = 0.0;
        for u in 1..n_st { wa += w[u] * a_sum[u]; wb += w[u] * bv[u]; }
        if wa > 0.0 && wb > 0.0 {
            let sb = (wa / wb).sqrt();
            for u in 1..n_st { bv[u] *= sb; }
        }
        if it >= 25 && it % 15 == 0 {
            for u in 1..n_st {
                if b_flags[u].len() <= 1 { continue; }
                let mut sum_sq = 0.0;
                for &(fid, m) in &b_flags[u] {
                    sum_sq += ((m as f64) * (den_d[fid] + 1e-30)).sqrt();
                }
                if sum_sq > 0.0 {
                    for &(fid, m) in &b_flags[u] {
                        theta[fid] = 0.5 * theta[fid] + 0.5 * (((m as f64) * (den_d[fid] + 1e-30)).sqrt() / sum_sq);
                    }
                    let sn: f64 = b_flags[u].iter().map(|&(fid, _)| theta[fid]).sum();
                    for &(fid, _) in &b_flags[u] { theta[fid] /= sn; }
                }
            }
        }
    }
    println!("[CF_{}] UPPER = {:.10}, DUAL = {:.10}, gap = {:.2e} ({:.3}s)",
        depth_blocks, best_u, best_d, best_u - best_d, t0.elapsed().as_secs_f64());
}

fn main() {
    let g = build_gamma24();
    test_cf_upper(&g, 1);
    test_cf_upper(&g, 2);
    test_cf_upper(&g, 3);
}
