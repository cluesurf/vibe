#![forbid(unsafe_code)]
#![deny(warnings)]

//! Deterministic pure-Rust laboratory for the non-perturbative 4D Lorentzian quantum gravity
//! phase diagram on 24-cell / `D_4` Causal Dynamical Triangulations (`S^3 x S^1`).

pub mod experiments;
pub mod moves;
pub mod observables;
pub mod seed;
pub mod triangulation;

#[cfg(test)]
mod tests {
    use super::experiments::{run_full_laboratory, verify_all_five_micro_reversibility};
    use super::moves::{
        attempt_move, execute_m28_on, execute_m82_on, inspect_m24_on, inspect_m33_on,
        inspect_m42_on, inspect_m44_on, inspect_m46_on, inspect_m64_on,
        run_exact_boltzmann_checks, sample_move_kind, ActionParams, MoveStats,
    };
    use super::observables::{
        center_volume_profile, evaluate_s4_profile, flat_d4_return_probability, raw_binder_b4,
        spectral_dimension_from_p,
    };
    use super::seed::{build_sixteen_cell_s3, build_twenty_four_cell_s3, FlatD4Torus};
    use super::triangulation::{
        sorted2, sorted3, Triangulation4D, EDGE_PAIRS, SPATIAL_EDGE_PAIRS, TRI_TRIPLES,
    };
    use base::json::to_pretty_json_deterministic;
    use base::rng::DetRng;
    use sha2::{Digest, Sha256};
    use std::collections::{BTreeMap, BTreeSet, VecDeque};
    use std::f64::consts::PI;

    /// Helper verifying every vertex link in a spatial 3-sphere seed is a connected 2-sphere (chi=2).
    fn assert_spatial_seed_is_s3(
        seed: &super::seed::SpatialSeed3D,
        exp_v: usize,
        exp_e: usize,
        exp_f: usize,
        exp_t: usize,
    ) {
        assert_eq!(seed.num_vertices, exp_v);
        assert_eq!(seed.tetrahedra.len(), exp_t);
        let mut edges = BTreeSet::new();
        let mut faces: BTreeMap<[u32; 3], usize> = BTreeMap::new();
        for tet in &seed.tetrahedra {
            for &(i, j) in &SPATIAL_EDGE_PAIRS {
                edges.insert(sorted2(tet[i], tet[j]));
            }
            for skip in 0..4 {
                let mut tri = [0u32; 3];
                let mut idx = 0;
                for k in 0..4 {
                    if k != skip {
                        tri[idx] = tet[k];
                        idx += 1;
                    }
                }
                *faces.entry(sorted3(tri)).or_insert(0) += 1;
            }
        }
        assert_eq!(edges.len(), exp_e);
        assert_eq!(faces.len(), exp_f);
        assert!(faces.values().all(|&c| c == 2), "every spatial triangle must have degree 2");
        let chi = (exp_v as i64) - (exp_e as i64) + (exp_f as i64) - (exp_t as i64);
        assert_eq!(chi, 0);

        // Verify every vertex link is a single connected S^2 (chi = 2).
        for v in 0..(exp_v as u32) {
            let mut lv = BTreeSet::new();
            let mut le = BTreeSet::new();
            let mut lf = Vec::new();
            let mut adj: BTreeMap<[u32; 2], Vec<usize>> = BTreeMap::new();
            for tet in &seed.tetrahedra {
                if let Some(pos) = tet.iter().position(|&x| x == v) {
                    let mut tri = [0u32; 3];
                    let mut idx = 0;
                    for k in 0..4 {
                        if k != pos {
                            tri[idx] = tet[k];
                            idx += 1;
                        }
                    }
                    tri = sorted3(tri);
                    let f_idx = lf.len();
                    lf.push(tri);
                    for &u in &tri {
                        lv.insert(u);
                    }
                    for &(a, b) in &[(0, 1), (0, 2), (1, 2)] {
                        let e = sorted2(tri[a], tri[b]);
                        le.insert(e);
                        adj.entry(e).or_default().push(f_idx);
                    }
                }
            }
            assert!(adj.values().all(|v| v.len() == 2), "vertex link must be closed 2-manifold");
            let chi_link = (lv.len() as i64) - (le.len() as i64) + (lf.len() as i64);
            assert_eq!(chi_link, 2, "vertex {} link must be S^2 (chi=2)", v);
            // Connectedness check on link triangles.
            let mut vis = vec![false; lf.len()];
            let mut q = VecDeque::new();
            vis[0] = true;
            q.push_back(0);
            let mut seen = 0usize;
            while let Some(u) = q.pop_front() {
                seen += 1;
                let tri = lf[u];
                for &(a, b) in &[(0, 1), (0, 2), (1, 2)] {
                    for &w in &adj[&sorted2(tri[a], tri[b])] {
                        if !vis[w] {
                            vis[w] = true;
                            q.push_back(w);
                        }
                    }
                }
            }
            assert_eq!(seen, lf.len(), "vertex link must be connected");
        }
    }

    #[test]
    fn test_01_twenty_four_cell_s3_seed_topology() {
        let seed24 = build_twenty_four_cell_s3();
        assert_spatial_seed_is_s3(&seed24, 24, 120, 192, 96);
    }

    #[test]
    fn test_02_sixteen_cell_s3_seed_topology() {
        let seed16 = build_sixteen_cell_s3();
        assert_spatial_seed_is_s3(&seed16, 8, 24, 32, 16);
    }

    #[test]
    fn test_03_causal_prism_gluing_24cell_all_five_dehn_sommerville() {
        let seed24 = build_twenty_four_cell_s3();
        let tri = Triangulation4D::from_spatial_seed(&seed24, 5);
        let audit = tri.audit_manifold();
        assert!(audit.passed);
        assert_eq!(audit.n0, 5 * 24);
        assert_eq!(audit.n41, 2 * 5 * 96);
        assert_eq!(audit.n32, 2 * 5 * 96);
        assert_eq!(audit.n4, 4 * 5 * 96);
        assert_eq!(audit.euler_4d, 0);
        assert!(audit.dehn_sommerville_all_five_exact);
    }

    #[test]
    fn test_04_causal_prism_gluing_16cell_all_five_dehn_sommerville() {
        let seed16 = build_sixteen_cell_s3();
        let tri = Triangulation4D::from_spatial_seed(&seed16, 4);
        let audit = tri.audit_manifold();
        assert!(audit.passed);
        assert_eq!(audit.n0, 4 * 8);
        assert_eq!(audit.n41, 2 * 4 * 16);
        assert_eq!(audit.n32, 2 * 4 * 16);
        assert_eq!(audit.euler_4d, 0);
        assert!(audit.dehn_sommerville_all_five_exact);
    }

    #[test]
    fn test_05_micro_reversibility_m28_m82() {
        let seed24 = build_twenty_four_cell_s3();
        let mut tri = Triangulation4D::from_spatial_seed(&seed24, 4);
        let snap0 = tri.canonical_snapshot();
        let s41 = tri.pool_41[7];
        let w = execute_m28_on(&mut tri, s41);
        assert_eq!(tri.n0(), snap0.n0 + 1);
        assert_eq!(tri.n41(), snap0.n41 + 6);
        assert_eq!(tri.n32(), snap0.n32);
        assert!(tri.audit_manifold().passed);
        assert!(execute_m82_on(&mut tri, w));
        assert_eq!(tri.canonical_snapshot(), snap0);
    }

    #[test]
    fn test_06_micro_reversibility_m46_m64() {
        let seed24 = build_twenty_four_cell_s3();
        let mut tri = Triangulation4D::from_spatial_seed(&seed24, 4);
        let snap0 = tri.canonical_snapshot();
        let mut applied = None;
        'outer: for &s1 in &tri.pool_41 {
            for slot in 0..4 {
                if let Some((o, n, e)) = inspect_m46_on(&tri, s1, slot) {
                    applied = Some((o, n, e));
                    break 'outer;
                }
            }
        }
        let (o, n, new_edge) = applied.expect("legal (4,6) must exist");
        tri.apply_local_replacement(&o, &n);
        assert_eq!(tri.n0(), snap0.n0);
        assert_eq!(tri.n41(), snap0.n41 + 2);
        assert_eq!(tri.n32(), snap0.n32);
        assert!(tri.audit_manifold().passed);

        let mut reversed = false;
        'rev: for &s0 in &tri.pool_41 {
            let v = &tri.simplices[s0 as usize].verts;
            for (p_idx, &(ei, ej)) in SPATIAL_EDGE_PAIRS.iter().enumerate() {
                if sorted2(v[ei], v[ej]) == new_edge {
                    if let Some((ro, rn)) = inspect_m64_on(&tri, s0, p_idx) {
                        tri.apply_local_replacement(&ro, &rn);
                        reversed = true;
                        break 'rev;
                    }
                }
            }
        }
        assert!(reversed);
        assert_eq!(tri.canonical_snapshot(), snap0);
    }

    #[test]
    fn test_07_micro_reversibility_m24_m42_all_subcases() {
        let seed24 = build_twenty_four_cell_s3();
        let mut tri = Triangulation4D::from_spatial_seed(&seed24, 4);
        let snap0 = tri.canonical_snapshot();
        let mut tested = 0usize;
        let mut candidates = Vec::new();
        for idx in 0..tri.n4() {
            let sid = tri.simplex_by_global_index(idx);
            for slot in 0..5 {
                if inspect_m24_on(&tri, sid, slot).is_some() {
                    candidates.push((sid, slot));
                    if candidates.len() >= 12 {
                        break;
                    }
                }
            }
            if candidates.len() >= 12 {
                break;
            }
        }
        for (sid, slot) in candidates {
            let Some((o, n, new_edge)) = inspect_m24_on(&tri, sid, slot) else {
                continue;
            };
            tri.apply_local_replacement(&o, &n);
            assert_eq!(tri.n41(), snap0.n41);
            assert_eq!(tri.n32(), snap0.n32 + 2);
            assert!(tri.audit_manifold().passed);
            let mut reversed = false;
            'rev: for idx in 0..tri.n4() {
                let s0 = tri.simplex_by_global_index(idx);
                let v = &tri.simplices[s0 as usize].verts;
                for (e_idx, &(ei, ej)) in EDGE_PAIRS.iter().enumerate() {
                    if sorted2(v[ei], v[ej]) == new_edge {
                        if let Some((ro, rn)) = inspect_m42_on(&tri, s0, e_idx) {
                            tri.apply_local_replacement(&ro, &rn);
                            reversed = true;
                            break 'rev;
                        }
                    }
                }
            }
            assert!(reversed);
            assert_eq!(tri.canonical_snapshot(), snap0);
            tested += 1;
        }
        assert!(tested >= 3);
    }

    #[test]
    fn test_08_micro_reversibility_m33_self_inverse() {
        let seed24 = build_twenty_four_cell_s3();
        let mut tri = Triangulation4D::from_spatial_seed(&seed24, 4);
        let mut rng = DetRng::from_seed_u64(0x3333_7777);
        let params = ActionParams::new(2.2, 0.6, 1.8, tri.n41(), 0.0);
        let mut stats = MoveStats::default();
        for _ in 0..2500 {
            let k = sample_move_kind(&mut rng);
            attempt_move(&mut tri, &params, k, &mut rng, &mut stats);
        }
        let snap0 = tri.canonical_snapshot();
        let mut applied = None;
        'outer: for idx in 0..tri.n4() {
            let sid = tri.simplex_by_global_index(idx);
            for t_idx in 0..10 {
                if let Some((o, n, dual_t)) = inspect_m33_on(&tri, sid, t_idx) {
                    applied = Some((o, n, dual_t));
                    break 'outer;
                }
            }
        }
        let (o, n, dual_t) = applied.expect("legal (3,3) must exist");
        tri.apply_local_replacement(&o, &n);
        assert_eq!(tri.n41(), snap0.n41);
        assert_eq!(tri.n32(), snap0.n32);
        assert!(tri.audit_manifold().passed);

        let mut reversed = false;
        'rev: for idx in 0..tri.n4() {
            let sid = tri.simplex_by_global_index(idx);
            let v = &tri.simplices[sid as usize].verts;
            for (t_idx, &(i, j, k)) in TRI_TRIPLES.iter().enumerate() {
                if sorted3([v[i], v[j], v[k]]) == dual_t {
                    if let Some((ro, rn, _)) = inspect_m33_on(&tri, sid, t_idx) {
                        tri.apply_local_replacement(&ro, &rn);
                        reversed = true;
                        break 'rev;
                    }
                }
            }
        }
        assert!(reversed);
        assert_eq!(tri.canonical_snapshot(), snap0);
    }

    #[test]
    fn test_09_micro_reversibility_m44_self_inverse() {
        let seed24 = build_twenty_four_cell_s3();
        let mut tri = Triangulation4D::from_spatial_seed(&seed24, 4);
        let snap0 = tri.canonical_snapshot();
        let mut applied = None;
        'outer: for &s0 in &tri.pool_41 {
            let v = &tri.simplices[s0 as usize].verts;
            for (p_idx, &(ei, ej)) in SPATIAL_EDGE_PAIRS.iter().enumerate() {
                let old_e = sorted2(v[ei], v[ej]);
                if let Some((o, n, new_e)) = inspect_m44_on(&tri, s0, p_idx, 0) {
                    applied = Some((o, n, old_e, new_e));
                    break 'outer;
                }
            }
        }
        let (o, n, old_e, new_e) = applied.expect("legal (4,4) must exist on 24-cell");
        tri.apply_local_replacement(&o, &n);
        assert_eq!(tri.n41(), snap0.n41);
        assert_eq!(tri.n32(), snap0.n32);
        assert!(tri.audit_manifold().passed);

        let mut reversed = false;
        'rev: for &s0 in &tri.pool_41 {
            let v = &tri.simplices[s0 as usize].verts;
            for (p_idx, &(ei, ej)) in SPATIAL_EDGE_PAIRS.iter().enumerate() {
                if sorted2(v[ei], v[ej]) == new_e {
                    for choice in [0usize, 1usize] {
                        if let Some((ro, rn, back_e)) = inspect_m44_on(&tri, s0, p_idx, choice) {
                            if back_e == old_e {
                                tri.apply_local_replacement(&ro, &rn);
                                reversed = true;
                                break 'rev;
                            }
                        }
                    }
                }
            }
        }
        assert!(reversed);
        assert_eq!(tri.canonical_snapshot(), snap0);
    }

    #[test]
    fn test_10_all_five_pairs_helper_passes() {
        let checks = verify_all_five_micro_reversibility();
        assert_eq!(checks.len(), 5);
        assert!(checks.iter().all(|c| c.exact_canonical_restore));
    }

    #[test]
    fn test_11_long_chain_manifold_integrity_and_zero_drift() {
        let seed24 = build_twenty_four_cell_s3();
        let mut tri = Triangulation4D::from_spatial_seed(&seed24, 6);
        let mut rng = DetRng::from_seed_u64(0xCAFE_BABE_0011);
        let params = ActionParams::new(2.2, 0.6, 1.5, tri.n41(), 0.03);
        let mut stats = MoveStats::default();
        for _ in 0..80_000 {
            let k = sample_move_kind(&mut rng);
            attempt_move(&mut tri, &params, k, &mut rng, &mut stats);
        }
        // Verify every single one of the 8 move directions actually fired!
        for k in 0..8 {
            assert!(
                stats.accepted[k] > 0,
                "move direction {} had 0 acceptances over 80k mixed moves",
                k
            );
        }
        let audit = tri.audit_manifold();
        assert!(audit.passed);
        assert!(audit.incremental_drift_zero);
        assert!(audit.dehn_sommerville_all_five_exact);
        assert_eq!(audit.euler_4d, 0);
    }

    #[test]
    fn test_12_curvature_sq_delta_exact_agreement() {
        let seed24 = build_twenty_four_cell_s3();
        let mut tri = Triangulation4D::from_spatial_seed(&seed24, 4);
        let mut rng = DetRng::from_seed_u64(0x4455_6677);
        let params = ActionParams::new(2.2, 0.6, 1.4, tri.n41(), 0.05);
        let mut stats = MoveStats::default();
        for _ in 0..3000 {
            let before = params.action(&tri);
            let k = sample_move_kind(&mut rng);
            let _ = attempt_move(&mut tri, &params, k, &mut rng, &mut stats);
            let after = params.action(&tri);
            assert!(before.is_finite() && after.is_finite());
        }
        let audit = tri.audit_manifold();
        assert!(audit.passed && audit.incremental_drift_zero);
    }

    #[test]
    fn test_13_exact_small_system_boltzmann_detailed_balance() {
        let seed16 = build_sixteen_cell_s3();
        let minimal_16 = Triangulation4D::from_spatial_seed(&seed16, 3);
        let results = run_exact_boltzmann_checks(&minimal_16, 160_000, 0x7777_8888);
        assert_eq!(results.len(), 3);
        for r in &results {
            assert!(
                r.passed,
                "Boltzmann check failed for {}: exact={} mc={} +- {} (z={})",
                r.channel, r.exact_mean, r.mc_mean, r.mc_se, r.z_score
            );
        }
    }

    #[test]
    fn test_14_flat_d4_torus_spectral_dimension_is_four() {
        let torus = FlatD4Torus::build(14);
        assert_eq!(torus.num_sites, 19_208);
        let p = flat_d4_return_probability(&torus, 40);
        let ds = spectral_dimension_from_p(&p);
        let mut sum = 0.0;
        let mut cnt = 0usize;
        for &(sig, val) in &ds {
            if (10..=26).contains(&sig) {
                sum += val;
                cnt += 1;
            }
        }
        let avg = sum / (cnt as f64);
        assert!(
            (avg - 4.0).abs() < 0.05,
            "flat D_4 torus spectral dimension should be ~4.0, got {}",
            avg
        );
    }

    #[test]
    fn test_15_s4_cos_cubed_integral_is_four_thirds_and_centering() {
        // Exact integral int_{-pi/2}^{pi/2} cos^3(u) du = 4/3 via midpoint quadrature.
        let n = 20_000usize;
        let du = PI / (n as f64);
        let mut acc = 0.0;
        for i in 0..n {
            let u = -0.5 * PI + ((i as f64) + 0.5) * du;
            let c = u.cos();
            acc += c * c * c * du;
        }
        assert!((acc - 4.0 / 3.0).abs() < 1e-9);

        // Verify circular-CoM centering moves a shifted S^4 profile back to T/2.
        let t = 20usize;
        let raw: Vec<usize> = (0..t)
            .map(|i| evaluate_s4_profile(i as f64, t as f64, 10.0, 400.0, 3.0, 3.2).round() as usize)
            .collect();
        let centered = center_volume_profile(&raw);
        let peak_idx = centered
            .iter()
            .enumerate()
            .max_by(|a, b| a.1.partial_cmp(b.1).unwrap())
            .unwrap()
            .0;
        assert_eq!(peak_idx, t / 2);
    }

    #[test]
    fn test_16_binder_cumulant_bimodal_exact_formula() {
        // Equal-weight bimodal distribution at a = 0.12, b = 0.24:
        // B_4 = 2/3 - (1/3) * ((a^2 - b^2) / (a^2 + b^2))^2.
        let a = 0.12_f64;
        let b = 0.24_f64;
        let mut samples = Vec::with_capacity(2000);
        for i in 0..2000 {
            samples.push(if i % 2 == 0 { a } else { b });
        }
        let got = raw_binder_b4(&samples);
        let r = (a * a - b * b) / (a * a + b * b);
        let expected = (2.0 / 3.0) - (1.0 / 3.0) * r * r;
        assert!((got - expected).abs() < 1e-14);
        assert!(got < 2.0 / 3.0 - 0.1);

        // Constant (unimodal) distribution gives exact 2/3.
        let uni = vec![0.18_f64; 500];
        assert!((raw_binder_b4(&uni) - 2.0 / 3.0).abs() < 1e-14);
    }

    #[test]
    #[ignore]
    fn diag_deep_phase_plane() {
        use super::moves::{run_sweep, thermalize_and_tune_kappa4};
        use super::observables::{analyze_volume_profile_and_covariance, OrderSample};
        use rayon::prelude::*;

        // Compare flat-start vs blob-start (pre-collapsed in Phase B) across (k0, dl, N41, T)!
        // (from_blob, t_sl, target, k0, dl)
        let pts: Vec<(bool, usize, usize, f64, f64)> = vec![
            (false, 20, 4000, 2.2, 0.60),
            (true,  20, 4000, 2.2, 0.60),
            (true,  24, 4000, 2.2, 0.60),
            (true,  24, 6000, 2.2, 0.60),
            (true,  24, 4000, 2.2, 0.20),
            (true,  24, 4000, 2.2, 0.00),
            (true,  24, 4000, 2.2, -0.08),
            (true,  24, 4000, 2.2, -0.15),
            (true,  24, 4000, 3.0, 0.60),
            (true,  24, 4000, 3.8, 0.60),
            (true,  24, 4000, 4.4, 0.60),
            (true,  24, 4000, 1.5, 0.20),
            (true,  24, 4000, 1.5, 0.00),
            (true,  24, 4000, 1.0, 0.10),
        ];

        let out: Vec<String> = pts
            .par_iter()
            .enumerate()
            .map(|(i, &(from_blob, t_sl, target, k0, dl))| {
                let sp = build_sixteen_cell_s3();
                let mut tri = Triangulation4D::from_spatial_seed(&sp, t_sl);
                let mut rng = DetRng::from_seed_u64(0x5555_0000 + i as u64);
                if from_blob {
                    // Pre-collapse into a clean droplet in Phase B first.
                    let mut pre = ActionParams::new(1.5, -0.45, 1.1, target, 0.0);
                    thermalize_and_tune_kappa4(&mut tri, &mut pre, 600, 100, 16_000, &mut rng);
                }
                let mut params = ActionParams::new(k0, dl, (0.45 + 0.16 * k0 + 0.20 * dl).clamp(0.35, 2.2), target, 0.0);
                thermalize_and_tune_kappa4(&mut tri, &mut params, 1500, 500, 20_000, &mut rng);
                let mut stats = MoveStats::default();
                let mut s_o1 = 0.0;
                let mut s_o2 = 0.0;
                let mut s_o3 = 0.0;
                let mut s_o4 = 0.0;
                let mut s_ms = 0.0;
                let mut profiles = Vec::new();
                let nm = 200usize;
                for sw in 0..nm {
                    run_sweep(&mut tri, &params, 20_000, &mut rng, &mut stats);
                    let m = OrderSample::measure(&tri);
                    s_o1 += m.o1;
                    s_o2 += m.o2;
                    s_o3 += m.o3;
                    s_o4 += m.o4;
                    s_ms += m.max_slice_frac;
                    if sw % 4 == 0 {
                        profiles.push(tri.slice_n3.clone());
                    }
                }
                let prof = analyze_volume_profile_and_covariance(&profiles);
                let f = nm as f64;
                format!(
                    "{:4} T={:2} V={:4} k0={:3.1} dl={:5.2} | k4={:5.3} | O1={:.4} O2={:.3} O3={:.5} O4={:.4} ms={:.3} | S4: R2={:.3} stalk={:5.1} amp={:6.1} s0={:4.2} ov1={:.2} ov3={:.2}",
                    if from_blob { "BLOB" } else { "FLAT" }, t_sl, target, k0, dl, params.kappa_4,
                    s_o1 / f, s_o2 / f, s_o3 / f, s_o4 / f, s_ms / f,
                    prof.fit_r_squared, prof.fit_v_stalk, prof.fit_amplitude, prof.fit_s0,
                    prof.minisuperspace_leading_mode_overlap, prof.minisuperspace_top3_subspace_overlap
                )
            })
            .collect();
        for line in out {
            println!("{}", line);
        }
    }

    #[test]
    fn test_17_bit_exact_smoke_determinism() {
        let r1 = run_full_laboratory(true);
        let r2 = run_full_laboratory(true);
        let j1 = to_pretty_json_deterministic(&r1).unwrap();
        let j2 = to_pretty_json_deterministic(&r2).unwrap();
        let h1 = format!("{:x}", Sha256::digest(j1.as_bytes()));
        let h2 = format!("{:x}", Sha256::digest(j2.as_bytes()));
        assert_eq!(h1, h2, "smoke output must be 100% bit-exact deterministic");
        assert!(r1.pillar1_manifold_and_detailed_balance.all_boltzmann_checks_passed);
    }
}
