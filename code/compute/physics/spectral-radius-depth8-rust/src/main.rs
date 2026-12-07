use std::collections::HashMap;
use std::thread;
use std::time::Instant;

const D4_ROOTS: [[i32; 4]; 24] = [
    [1, 1, 0, 0], [1, -1, 0, 0], [-1, 1, 0, 0], [-1, -1, 0, 0],
    [1, 0, 1, 0], [1, 0, -1, 0], [-1, 0, 1, 0], [-1, 0, -1, 0],
    [1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, 1], [-1, 0, 0, -1],
    [0, 1, 1, 0], [0, 1, -1, 0], [0, -1, 1, 0], [0, -1, -1, 0],
    [0, 1, 0, 1], [0, 1, 0, -1], [0, -1, 0, 1], [0, -1, 0, -1],
    [0, 0, 1, 1], [0, 0, 1, -1], [0, 0, -1, 1], [0, 0, -1, -1],
];
const CANON_MASK_OF_K: [u32; 4] = [0, 1, 1 | (1 << 4), 1 | (1 << 4) | (1 << 8)];
const CANON_BITS_OF_K: [[u8; 3]; 4] = [[0,0,0], [0,0,0], [0,4,0], [0,4,8]];
const N_C: usize = 217;
const ALL24: u32 = (1u32 << 24) - 1;
const STEP_V_MASK: u32 = (1u32 << 30) - 1;
const STEP_SLOT_SHIFT: u32 = 30;
const EDGE_ID_MASK: u32 = (1u32 << 27) - 1;
const EDGE_MULT_SHIFT: u32 = 27;

#[inline] fn dot4(a: [i32; 4], b: [i32; 4]) -> i32 { a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3] }
#[inline] fn perm_mask(perm: &[u8; 24], mut mask: u32) -> u32 {
    let mut out = 0u32;
    while mask != 0 { let bit = mask.trailing_zeros() as usize; out |= 1u32 << perm[bit]; mask &= mask - 1; }
    out
}

struct Ctx {
    adj_mask: [u32; 24], wf4: Vec<[u8; 24]>, wf4_mul: Vec<u16>, wf4_inv: Vec<u16>,
    cliques: Vec<u32>, c2id: HashMap<u32, usize>, comm_all: [u32; N_C],
    perm_c: Vec<u8>, canon_perms_by_cid: Vec<Vec<u16>>, stab_canon_k: [Vec<u16>; 4],
}
fn build_ctx() -> Ctx {
    let mut adj_mask = [0u32; 24];
    for a in 0..24 { for b in 0..24 { if dot4(D4_ROOTS[a], D4_ROOTS[b]) == 1 { adj_mask[a] |= 1u32 << b; } } }
    let simple_roots = [[0,1,-1,0], [0,0,1,-1], [0,0,0,1], [1,-1,-1,-1]];
    let mut gens = Vec::new();
    for alpha in simple_roots {
        let aa = dot4(alpha, alpha); let mut perm = [0u8; 24];
        for s in 0..24 {
            let v = D4_ROOTS[s]; let two_va = 2 * dot4(v, alpha);
            let img = [v[0]-two_va*alpha[0]/aa, v[1]-two_va*alpha[1]/aa, v[2]-two_va*alpha[2]/aa, v[3]-two_va*alpha[3]/aa];
            perm[s] = D4_ROOTS.iter().position(|&o| o == img).unwrap() as u8;
        }
        gens.push(perm);
    }
    let mut id = [0u8; 24]; for i in 0..24 { id[i] = i as u8; }
    let mut wf4 = vec![id]; let mut p2i = HashMap::new(); p2i.insert(id, 0u16);
    let mut head = 0;
    while head < wf4.len() {
        let cur = wf4[head]; head += 1;
        for g in &gens {
            let mut nxt = [0u8; 24]; for i in 0..24 { nxt[i] = g[cur[i] as usize]; }
            if !p2i.contains_key(&nxt) { let idx = wf4.len() as u16; p2i.insert(nxt, idx); wf4.push(nxt); }
        }
    }
    let mut wf4_mul = vec![0u16; 1152*1152]; let mut wf4_inv = vec![0u16; 1152];
    for p in 0..1152 { for q in 0..1152 {
        let mut prod = [0u8; 24]; for i in 0..24 { prod[i] = wf4[p][wf4[q][i] as usize]; }
        let idx = p2i[&prod]; wf4_mul[p*1152+q] = idx; if idx == 0 { wf4_inv[p] = q as u16; }
    }}
    let mut cliques = vec![0u32]; let mut csize = vec![0u8]; let mut c2id = HashMap::new(); c2id.insert(0, 0);
    for a in 0..24 { let m = 1u32<<a; c2id.insert(m, cliques.len()); cliques.push(m); csize.push(1); }
    for a in 0..24 { for b in (a+1)..24 { if (adj_mask[a]>>b)&1 != 0 { let m = (1u32<<a)|(1u32<<b); c2id.insert(m, cliques.len()); cliques.push(m); csize.push(2); } } }
    for a in 0..24 { for b in (a+1)..24 { if (adj_mask[a]>>b)&1 == 0 { continue; } for c in (b+1)..24 { if ((adj_mask[a]>>c)&1 != 0) && ((adj_mask[b]>>c)&1 != 0) { let m = (1u32<<a)|(1u32<<b)|(1u32<<c); c2id.insert(m, cliques.len()); cliques.push(m); csize.push(3); } } } }
    let mut comm_all = [ALL24; N_C];
    for i in 1..N_C {
        let mut comm = ALL24; let mut cm = cliques[i];
        while cm != 0 { let a = cm.trailing_zeros() as usize; comm &= adj_mask[a]; cm &= cm - 1; }
        comm_all[i] = comm;
    }
    let mut perm_c = vec![0u8; 1152*N_C];
    for pi in 0..1152 { for cid in 0..N_C { perm_c[pi*N_C+cid] = c2id[&perm_mask(&wf4[pi], cliques[cid])] as u8; } }
    let mut stab_canon_k: [Vec<u16>; 4] = [Vec::new(), Vec::new(), Vec::new(), Vec::new()];
    for pi in 0..1152u16 {
        stab_canon_k[0].push(pi);
        for k in 1..=3 { if perm_mask(&wf4[pi as usize], CANON_MASK_OF_K[k]) == CANON_MASK_OF_K[k] { stab_canon_k[k].push(pi); } }
    }
    let mut canon_perms_by_cid = vec![Vec::new(); 217];
    for cid in 1..217 {
        let tgt = CANON_MASK_OF_K[csize[cid] as usize];
        for pi in 0..1152u16 { if perm_mask(&wf4[pi as usize], cliques[cid]) == tgt { canon_perms_by_cid[cid].push(pi); } }
    }
    Ctx { adj_mask, wf4, wf4_mul, wf4_inv, cliques, c2id, comm_all, perm_c, canon_perms_by_cid, stab_canon_k }
}

struct Aut {
    depth: usize, n_states: usize, k: Vec<u8>,
    step_v_slot: Vec<u32>, step_perm: Vec<u16>,
    aut_row: Vec<i32>, min_coset_tbl: Vec<u16>,
    nontriv_aut: Vec<Vec<u16>>,
}
impl Aut {
    #[inline] fn min_coset(&self, id: u32, p: u16) -> u16 {
        let r = self.aut_row[id as usize];
        if r < 0 { p } else { self.min_coset_tbl[(r as usize)*1152 + p as usize] }
    }
    #[inline] fn aut_group(&self, id: usize) -> &[u16] {
        let r = self.aut_row[id];
        if r < 0 { &[0u16] } else { &self.nontriv_aut[r as usize] }
    }
}
fn build_d1(ctx: &Ctx) -> Aut {
    let mut step_v_slot = vec![u32::MAX; 4*24]; let mut step_perm = vec![0u16; 4*24];
    for u in 0..4usize {
        let c0 = CANON_MASK_OF_K[u];
        for b in 0..24 {
            if (c0 & (1u32<<b)) != 0 { continue; }
            let nc0 = (1u32<<b) | (c0 & ctx.adj_mask[b]);
            let nk = nc0.count_ones() as usize;
            let bp = ctx.canon_perms_by_cid[ctx.c2id[&nc0]][0];
            let ib = ctx.wf4[bp as usize][b];
            let slot = (0..nk).find(|&i| CANON_BITS_OF_K[nk][i] == ib).unwrap() as u32;
            step_v_slot[u*24 + b] = (slot << STEP_SLOT_SHIFT) | (nk as u32);
            step_perm[u*24 + b] = bp;
        }
    }
    let nontriv: Vec<Vec<u16>> = (0..4).map(|u| ctx.stab_canon_k[u].clone()).collect();
    let mut tbl = vec![0u16; 4*1152];
    for u in 0..4 { for p in 0..1152 {
        let mut mn = 1152u16;
        for &h in &nontriv[u] { mn = mn.min(ctx.wf4_mul[(h as usize)*1152 + p]); }
        tbl[u*1152 + p] = mn;
    }}
    Aut { depth: 1, n_states: 4, k: vec![0,1,2,3], step_v_slot, step_perm, aut_row: vec![0,1,2,3], min_coset_tbl: tbl, nontriv_aut: nontriv }
}

fn expand_par(ctx: &Ctx, prev: &Aut, n_threads: usize) -> Aut {
    let mut k_arr = vec![0u8]; let mut self_id = vec![0u32]; let mut self_p = vec![0u16];
    let mut down_id = vec![0u32; 3]; let mut down_p = vec![0u16; 3];
    let mut step_v_slot = vec![u32::MAX; 24]; let mut step_perm = vec![0u16; 24];
    let mut key2id: HashMap<(u8, [u32; 3], [u16; 3]), u32> = HashMap::new();
    key2id.insert((0, [0,0,0], [0,0,0]), 0);
    let mut head = 0usize;
    while head < k_arr.len() {
        let wave_end = (head + 2048 * n_threads).min(k_arr.len());
        let wlen = wave_end - head;
        let nt = n_threads.min(wlen).max(1);
        let ch = (wlen + nt - 1) / nt;
        let kr = &k_arr; let sir = &self_id; let spr = &self_p; let dir = &down_id; let dpr = &down_p;
        let batches: Vec<Vec<(u32, u8, u8, [u32;3], [u16;3], u16, u8)>> = thread::scope(|sc| {
            let mut hs = Vec::new();
            for ti in 0..nt {
                let s = head + ti*ch; let e = (s+ch).min(wave_end);
                if s >= e { continue; }
                hs.push(sc.spawn(move || {
                    let mut out = Vec::with_capacity((e-s)*23);
                    for u in s..e {
                        let ku = kr[u] as usize; let c0 = CANON_MASK_OF_K[ku];
                        let s_id = sir[u]; let s_p = spr[u];
                        for b in 0..24 {
                            if (c0 & (1u32<<b)) != 0 { continue; }
                            let adj_b = ctx.adj_mask[b]; let nc0 = (1u32<<b) | (c0 & adj_b);
                            let mut tmp_a = [0u8; 3]; let mut tmp_id = [0u32; 3]; let mut tmp_p = [0u16; 3];
                            tmp_a[0] = b as u8; tmp_id[0] = s_id; tmp_p[0] = s_p;
                            let mut nk = 1;
                            for i in 0..ku {
                                let a = CANON_BITS_OF_K[ku][i] as usize;
                                if (adj_b & (1u32<<a)) == 0 { continue; }
                                let aid = dir[u*3+i]; let ap = dpr[u*3+i];
                                let bl = ctx.wf4[ap as usize][b] as usize;
                                let si = (aid as usize)*24 + bl;
                                let nid = prev.step_v_slot[si] & STEP_V_MASK;
                                let q = prev.step_perm[si];
                                let comp = ctx.wf4_mul[(q as usize)*1152 + ap as usize];
                                tmp_a[nk] = a as u8; tmp_id[nk] = nid; tmp_p[nk] = prev.min_coset(nid, comp);
                                nk += 1;
                            }
                            let cid = ctx.c2id[&nc0];
                            let mut best_p = 0u16; let mut b_id = [u32::MAX; 3]; let mut b_pp = [u16::MAX; 3]; let mut has = false;
                            for &g in &ctx.canon_perms_by_cid[cid] {
                                let ga = &ctx.wf4[g as usize]; let gi = ctx.wf4_inv[g as usize] as usize;
                                let mut ca = [0u8; 3]; let mut cid_a = [0u32; 3]; let mut cp = [0u16; 3];
                                for i in 0..nk {
                                    ca[i] = ga[tmp_a[i] as usize]; cid_a[i] = tmp_id[i];
                                    cp[i] = prev.min_coset(tmp_id[i], ctx.wf4_mul[(tmp_p[i] as usize)*1152 + gi]);
                                }
                                if nk == 2 && ca[0] > ca[1] { ca.swap(0,1); cid_a.swap(0,1); cp.swap(0,1); }
                                else if nk == 3 {
                                    if ca[0] > ca[1] { ca.swap(0,1); cid_a.swap(0,1); cp.swap(0,1); }
                                    if ca[1] > ca[2] { ca.swap(1,2); cid_a.swap(1,2); cp.swap(1,2); }
                                    if ca[0] > ca[1] { ca.swap(0,1); cid_a.swap(0,1); cp.swap(0,1); }
                                }
                                let mut key_id = [0u32; 3]; let mut key_p = [0u16; 3];
                                for i in 0..nk { key_id[i] = cid_a[i]; key_p[i] = cp[i]; }
                                if !has || (key_id, key_p) < (b_id, b_pp) { has = true; best_p = g; b_id = key_id; b_pp = key_p; }
                            }
                            let ib = ctx.wf4[best_p as usize][b];
                            let mut slot = 0u8;
                            for i in 0..nk { if CANON_BITS_OF_K[nk][i] == ib { slot = i as u8; break; } }
                            out.push((u as u32, b as u8, nk as u8, b_id, b_pp, best_p, slot));
                        }
                    }
                    out
                }));
            }
            hs.into_iter().map(|h| h.join().unwrap()).collect()
        });
        for batch in batches {
            for (u, b, nk, bid, bpp, bp, slot) in batch {
                let v = *key2id.entry((nk, bid, bpp)).or_insert_with(|| {
                    let nv = k_arr.len() as u32; k_arr.push(nk);
                    let sid_u = self_id[u as usize] as usize; let sp_u = self_p[u as usize] as usize;
                    let bls = ctx.wf4[sp_u][b as usize] as usize;
                    let nsid = prev.step_v_slot[sid_u*24 + bls] & STEP_V_MASK;
                    let qs = prev.step_perm[sid_u*24 + bls] as usize;
                    let c1 = ctx.wf4_mul[qs*1152 + sp_u] as usize;
                    let c2 = ctx.wf4_mul[c1*1152 + ctx.wf4_inv[bp as usize] as usize];
                    self_id.push(nsid); self_p.push(prev.min_coset(nsid, c2));
                    down_id.extend_from_slice(&bid); down_p.extend_from_slice(&bpp);
                    step_v_slot.extend_from_slice(&[u32::MAX; 24]); step_perm.extend_from_slice(&[0u16; 24]);
                    nv
                });
                step_v_slot[(u as usize)*24 + b as usize] = ((slot as u32) << STEP_SLOT_SHIFT) | v;
                step_perm[(u as usize)*24 + b as usize] = bp;
            }
        }
        head = wave_end;
    }
    let n = k_arr.len();
    let mut aut_row = vec![-1i32; n];
    let mut nontriv: Vec<Vec<u16>> = vec![(0..1152u16).collect()];
    aut_row[0] = 0;
    for v in 1..n {
        let kv = k_arr[v] as usize;
        let mut aut = Vec::new();
        for &g in &ctx.stab_canon_k[kv] {
            let ga = &ctx.wf4[g as usize]; let gi = ctx.wf4_inv[g as usize] as usize;
            let mut ok = true;
            for i in 0..kv {
                let x = ga[CANON_BITS_OF_K[kv][i] as usize];
                let j = (0..kv).find(|&t| CANON_BITS_OF_K[kv][t] == x).unwrap();
                if down_id[v*3+i] != down_id[v*3+j] || prev.min_coset(down_id[v*3+i], ctx.wf4_mul[(down_p[v*3+i] as usize)*1152 + gi]) != down_p[v*3+j] {
                    ok = false; break;
                }
            }
            if ok { aut.push(g); }
        }
        if aut.len() > 1 { aut_row[v] = nontriv.len() as i32; nontriv.push(aut); }
    }
    let mut tbl = vec![0u16; nontriv.len()*1152];
    for (r, aut) in nontriv.iter().enumerate() {
        for p in 0..1152 {
            let mut mn = 1152u16;
            for &h in aut { mn = mn.min(ctx.wf4_mul[(h as usize)*1152 + p]); }
            tbl[r*1152 + p] = mn;
        }
    }
    Aut { depth: prev.depth+1, n_states: n, k: k_arr, step_v_slot, step_perm, aut_row, min_coset_tbl: tbl, nontriv_aut: nontriv }
}

fn cf_step(ctx: &Ctx, st: [u8; 4], depth_blocks: usize, b: usize) -> [u8; 4] {
    let mut len = 0; while len < depth_blocks && st[len] != 0 { len += 1; }
    let c0_mask = ctx.cliques[st[0] as usize];
    let a0 = c0_mask & ctx.adj_mask[b]; let r0 = c0_mask & !a0;
    let c0_new = (1u32 << b) | a0;
    if len == 0 { let mut res = [0u8; 4]; res[0] = ctx.c2id[&c0_new] as u8; res }
    else if r0 == 0 { let mut res = st; res[0] = ctx.c2id[&c0_new] as u8; res }
    else if a0 == 0 { let mut res = [0u8; 4]; res[0] = ctx.c2id[&c0_new] as u8; for i in 1..depth_blocks { res[i] = st[i-1]; } res }
    else {
        let mut res = [0u8; 4]; res[0] = ctx.c2id[&c0_new] as u8;
        let mut rem = r0; let mut stopped = false;
        for i in 1..len {
            let ci_mask = ctx.cliques[st[i] as usize];
            let s_i = ci_mask & ctx.comm_all[ctx.c2id[&rem]];
            let r_i = ci_mask & !s_i;
            res[i] = ctx.c2id[&(rem | s_i)] as u8;
            if s_i == 0 { for j in (i+1)..depth_blocks { res[j] = st[j-1]; } stopped = true; break; }
            else if r_i == 0 { for j in (i+1)..depth_blocks { res[j] = st[j]; } stopped = true; break; }
            else { rem = r_i; }
        }
        if !stopped && len < depth_blocks { res[len] = ctx.c2id[&rem] as u8; }
        res
    }
}

fn run_s6_cf4(ctx: &Ctx, d6: &Aut, n_threads: usize) {
    let t0 = Instant::now();
    let cf_m = 4usize;
    let mut states: Vec<(u32, [u8; 4])> = vec![(0, [0,0,0,0])];
    let mut s2id: HashMap<(u32, [u8; 4]), u32> = HashMap::with_capacity(1_500_000);
    s2id.insert((0, [0,0,0,0]), 0);
    let mut step_v_slot: Vec<u32> = vec![u32::MAX; 24];
    let mut head = 0usize;
    while head < states.len() {
        let u = head; head += 1;
        let (sid, cf) = states[u];
        let ku = d6.k[sid as usize] as usize;
        let c0 = CANON_MASK_OF_K[ku];
        for b in 0..24usize {
            if (c0 & (1u32<<b)) != 0 { continue; }
            let sv = d6.step_v_slot[(sid as usize)*24 + b];
            let nsid = sv & STEP_V_MASK;
            let q = d6.step_perm[(sid as usize)*24 + b] as usize;
            let ncf_raw = cf_step(ctx, cf, cf_m, b);
            let mut ncf_in_nsid = [0u8; 4];
            for i in 0..cf_m { ncf_in_nsid[i] = ctx.perm_c[q*N_C + ncf_raw[i] as usize]; }
            let grp = d6.aut_group(nsid as usize);
            let mut best = [255u8; 4]; let mut best_h = 0u16;
            for &h in grp {
                let base = (h as usize)*N_C;
                let mut cur = [0u8; 4];
                for i in 0..cf_m { cur[i] = ctx.perm_c[base + ncf_in_nsid[i] as usize]; }
                if cur < best { best = cur; best_h = h; }
            }
            let key = (nsid, best);
            let v = *s2id.entry(key).or_insert_with(|| {
                let nv = states.len() as u32;
                states.push(key);
                step_v_slot.extend_from_slice(&[u32::MAX; 24]);
                nv
            });
            let total_p = ctx.wf4_mul[(best_h as usize)*1152 + q] as usize;
            let ib = ctx.wf4[total_p][b];
            let kv = d6.k[nsid as usize] as usize;
            let slot = (0..kv).find(|&i| CANON_BITS_OF_K[kv][i] == ib).unwrap() as u32;
            step_v_slot[u*24 + b] = (slot << STEP_SLOT_SHIFT) | v;
        }
    }
    let n = states.len();
    drop(s2id);
    println!("[S_6 x CF_4] built {} states in {:.2}s", n, t0.elapsed().as_secs_f64());

    let mut flag_id = vec![u32::MAX; n*3];
    let mut owner = Vec::with_capacity(n*2); let mut d_mult = Vec::with_capacity(n*2);
    let mut b_off = vec![0u32; n+1]; let mut b_packed = Vec::with_capacity(n*2);
    for v in 1..n {
        let (sid, cf) = states[v];
        let kv = d6.k[sid as usize] as usize;
        let mut rep = [0u8, 1, 2];
        for &h in d6.aut_group(sid as usize) {
            let base = (h as usize)*N_C;
            let mut fixes = true;
            for i in 0..cf_m { if ctx.perm_c[base + cf[i] as usize] != cf[i] { fixes = false; break; } }
            if !fixes { continue; }
            for i in 0..kv {
                let x = ctx.wf4[h as usize][CANON_BITS_OF_K[kv][i] as usize];
                let j = (0..kv).find(|&t| CANON_BITS_OF_K[kv][t] == x).unwrap();
                let a = rep[i]; let b = rep[j]; let mn = a.min(b); let mx = a.max(b);
                for t in 0..kv { if rep[t] == mx { rep[t] = mn; } }
            }
        }
        for i in 0..kv {
            if rep[i] as usize == i {
                let fid = owner.len() as u32; let mut m = 0u8;
                for j in 0..kv { if rep[j] as usize == i { flag_id[v*3+j] = fid; m += 1; } }
                owner.push(v as u32); d_mult.push(m);
                b_packed.push(((m as u32)<<EDGE_MULT_SHIFT) | fid);
            }
        }
        b_off[v+1] = b_packed.len() as u32;
    }
    let nf = owner.len();
    let mut a_off = vec![0u32; n+1]; let mut a_packed = Vec::with_capacity(n*22);
    for u in 0..n {
        let mut tmp = [0u32; 24]; let mut cnt = 0;
        for b in 0..24 {
            let sv = step_v_slot[u*24+b];
            if sv != u32::MAX { tmp[cnt] = flag_id[((sv&STEP_V_MASK) as usize)*3 + (sv>>STEP_SLOT_SHIFT) as usize]; cnt += 1; }
        }
        tmp[..cnt].sort_unstable();
        let mut i = 0;
        while i < cnt {
            let f0 = tmp[i]; let mut m = 1u32;
            while i+(m as usize) < cnt && tmp[i+(m as usize)] == f0 { m += 1; }
            a_packed.push((m<<EDGE_MULT_SHIFT)|f0); i += m as usize;
        }
        a_off[u+1] = a_packed.len() as u32;
    }
    drop(step_v_slot); drop(flag_id); drop(states);

    let mut c_counts = vec![0u32; nf];
    for v in 1..n { for i in a_off[v] as usize..a_off[v+1] as usize { c_counts[(a_packed[i]&EDGE_ID_MASK) as usize] += 1; } }
    let mut c_off = vec![0u32; nf+1];
    for e in 0..nf { c_off[e+1] = c_off[e] + c_counts[e]; }
    let mut c_packed = vec![0u32; c_off[nf] as usize];
    let mut c_cur = c_off[..nf].to_vec();
    for v in 1..n {
        for i in a_off[v] as usize..a_off[v+1] as usize {
            let p = a_packed[i]; let e = (p&EDGE_ID_MASK) as usize;
            c_packed[c_cur[e] as usize] = ((p>>EDGE_MULT_SHIFT)<<EDGE_MULT_SHIFT) | (v as u32);
            c_cur[e] += 1;
        }
    }

    let mut theta = vec![0.0; nf];
    for u in 1..n {
        let sd: f64 = (b_off[u] as usize..b_off[u+1] as usize).map(|i| (b_packed[i]>>EDGE_MULT_SHIFT) as f64).sum();
        for i in b_off[u] as usize..b_off[u+1] as usize { let p = b_packed[i]; theta[(p&EDGE_ID_MASK) as usize] = (p>>EDGE_MULT_SHIFT) as f64 / sd; }
    }
    let mut bv = vec![6.0; n]; let mut w = vec![1.0/(n-1) as f64; n]; w[0] = 0.0;
    let mut f = vec![0.0; nf]; let mut a_sum = vec![0.0; n]; let mut den_d = vec![0.0; nf]; let mut w_next = vec![0.0; n];
    let mut best_u = 24.0; let mut best_d = 0.0;
    for it in 0..350 {
        let cv = (nf + n_threads - 1) / n_threads;
        thread::scope(|sc| {
            for (ti, fc) in f.chunks_mut(cv).enumerate() {
                let s0 = ti*cv; let bvr = &bv; let owr = &owner; let dmr = &d_mult; let thr = &theta;
                sc.spawn(move || { for (loc, fe) in fc.iter_mut().enumerate() { let e = s0+loc; *fe = (dmr[e] as f64 / thr[e]) / bvr[owr[e] as usize]; } });
            }
        });
        let cc = (n + n_threads - 1) / n_threads;
        let ms: f64 = thread::scope(|sc| {
            let mut hs = Vec::new();
            for (ti, ac) in a_sum.chunks_mut(cc).enumerate() {
                let s0 = ti*cc; let fr = &f; let bvr = &bv; let aor = &a_off; let apr = &a_packed;
                hs.push(sc.spawn(move || {
                    let mut lm = 0.0f64;
                    for (loc, asv) in ac.iter_mut().enumerate() {
                        let v = s0+loc; let mut a = 0.0;
                        for i in aor[v] as usize..aor[v+1] as usize { let p = apr[i]; a += (p>>EDGE_MULT_SHIFT) as f64 * fr[(p&EDGE_ID_MASK) as usize]; }
                        *asv = a; let sv = if v==0 { a } else { a + bvr[v] }; if sv > lm { lm = sv; }
                    }
                    lm
                }));
            }
            hs.into_iter().map(|h| h.join().unwrap()).fold(0.0f64, f64::max)
        });
        if ms < best_u { best_u = ms; }
        let chk = it % 25 == 0 || it == 349;
        let dv: f64 = thread::scope(|sc| {
            let mut hs = Vec::new();
            for (ti, dc) in den_d.chunks_mut(cv).enumerate() {
                let s0 = ti*cv; let wr = &w; let cor = &c_off; let cpr = &c_packed; let owr = &owner; let dmr = &d_mult;
                hs.push(sc.spawn(move || {
                    let mut ld = 0.0;
                    for (loc, de) in dc.iter_mut().enumerate() {
                        let e = s0+loc; let mut acc = 0.0;
                        for i in cor[e] as usize..cor[e+1] as usize { let p = cpr[i]; acc += (p>>EDGE_MULT_SHIFT) as f64 * wr[(p&EDGE_ID_MASK) as usize]; }
                        *de = acc;
                        if chk && acc > 0.0 { let nu = wr[owr[e] as usize]*(dmr[e] as f64); if nu > 0.0 { ld += 2.0*(nu*acc).sqrt(); } }
                    }
                    ld
                }));
            }
            hs.into_iter().map(|h| h.join().unwrap()).sum()
        });
        if chk { if dv > best_d { best_d = dv; } if best_u - best_d < 1e-8 { break; } }
        let sw: f64 = thread::scope(|sc| {
            let mut hs = Vec::new();
            for (ti, wc) in w_next.chunks_mut(cc).enumerate() {
                let s0 = ti*cc; let bor = &b_off; let bpr = &b_packed; let ddr = &den_d; let fr = &f; let bvr = &bv;
                hs.push(sc.spawn(move || {
                    let mut ls = 0.0;
                    for (loc, wn) in wc.iter_mut().enumerate() {
                        let u = s0+loc; if u==0 { *wn = 0.0; continue; }
                        let mut acc = 0.0;
                        for i in bor[u] as usize..bor[u+1] as usize { let e = (bpr[i]&EDGE_ID_MASK) as usize; acc += ddr[e]*fr[e]; }
                        let nw = acc / bvr[u]; *wn = nw; ls += nw;
                    }
                    ls
                }));
            }
            hs.into_iter().map(|h| h.join().unwrap()).sum()
        });
        let inv_w = if sw > 0.0 { 1.0/sw } else { 0.0 };
        let mut wa = 0.0; let mut wb = 0.0;
        for u in 1..n {
            if inv_w > 0.0 { w[u] = 0.5*w[u] + 0.5*(w_next[u]*inv_w); }
            bv[u] = 0.5*bv[u] + 0.5*(ms - a_sum[u]);
            wa += w[u]*a_sum[u]; wb += w[u]*bv[u];
        }
        if wa > 0.0 && wb > 0.0 { let sb = (wa/wb).sqrt(); for u in 1..n { bv[u] *= sb; } }
        if it >= 25 && it % 15 == 0 {
            for u in 1..n {
                let s = b_off[u] as usize; let e = b_off[u+1] as usize; if e - s <= 1 { continue; }
                let ssq: f64 = (s..e).map(|i| ((b_packed[i]>>EDGE_MULT_SHIFT) as f64 * (den_d[(b_packed[i]&EDGE_ID_MASK) as usize]+1e-30)).sqrt()).sum();
                if ssq > 0.0 {
                    let mut sn = 0.0;
                    for i in s..e { let fid = (b_packed[i]&EDGE_ID_MASK) as usize; theta[fid] = 0.5*theta[fid] + 0.5*(((b_packed[i]>>EDGE_MULT_SHIFT) as f64 * (den_d[fid]+1e-30)).sqrt()/ssq); sn += theta[fid]; }
                    for i in s..e { theta[(b_packed[i]&EDGE_ID_MASK) as usize] /= sn; }
                }
            }
        }
    }
    println!("[S_6 x CF_4] states={}, flags={} -> U={:.10}, D={:.10} ({:.2}s)", n, nf, best_u, best_d, t0.elapsed().as_secs_f64());
}

fn main() {
    let t0 = Instant::now();
    let ctx = build_ctx();
    let d1 = build_d1(&ctx);
    let d2 = expand_par(&ctx, &d1, 8);
    let d3 = expand_par(&ctx, &d2, 8);
    let d4 = expand_par(&ctx, &d3, 8);
    let d5 = expand_par(&ctx, &d4, 12);
    let d6 = expand_par(&ctx, &d5, 12);
    println!("Built S_6 ({} states) in {:.2}s", d6.n_states, t0.elapsed().as_secs_f64());
    run_s6_cf4(&ctx, &d6, 12);
}
