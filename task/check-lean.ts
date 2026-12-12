// Deterministic Lean 4 kernel, `#print axioms`, `comparator.json` freeze, and structural verifier
// for `code/proof/Vibe.lean` and `code/proof/Statements.lean`.
//
// 1. Audits every `.lean` file under `code/proof/`:
//    - 0 sorry, 0 admit, 0 sorryAx, 0 axiom, 0 opaque, 0 native_decide, 0 unsafe, 0 implemented_by
//    - 0 bare `import Mathlib`, 0 `open Classical`
//    - `set_option autoImplicit false` in every module
//    - balanced namespace / section / end pairs
//    - separates substantive public headline theorems, exported cross-module helpers (`-- [helper]`),
//      and module-internal `private theorem` helpers
//    - verifies `Statements.lean` references all headline theorems without declaring new ones
// 2. Runs real `lake build` against the installed Lean 4.35.0 toolchain with strict exit-code
//    and zero-warning verification across `Vibe` and `Statements`.
// 3. Runs a real `#print axioms` kernel audit over EVERY public theorem via
//    `lake env lean --stdin`, verifying ONLY `{propext, Quot.sound, Classical.choice}` appear.
// 4. Extracts `{ name, module, signature, axioms }` for EVERY headline theorem directly from the
//    Lean 4.35.0 kernel (`Lean.collectAxioms` + `Meta.ppExpr`) and either writes
//    `code/proof/comparator.json` (`--update-freeze`) or FAILS CLOSED on any missing theorem,
//    altered signature, changed module, or unexpected axiom.
// 5. Verifies the machine-checked assumption & epistemic layer dependency DAG against
//    `code/proof/assumption-dag.json` (`0` cycles, `0` layer violations, 100% reachability).
// 6. Runs E-FND-0185's exact zero-float BigInt algebraic proof-certificate suite (Theorems 1..6).
//
//   pnpm run check:lean
//   pnpm run check:lean -- --update-freeze

import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInfiniteTimeProofs } from '@/code/measure/infinite-time-proofs'
import {
  checkAssumptionDag,
  classifyModuleLayer,
  QUARANTINED_LEGACY_MODULES,
  stripLeanCommentsAndStrings,
  type EpistemicLayer,
} from './check-assumption-dag'
import { checkLeanLink } from './check-lean-link'

const MIN_HEADLINE_THEOREM_COUNT = 1550
const EXPECTED_LEAN_TOOLCHAIN = 'leanprover/lean4:v4.35.0'
const EXPECTED_LEAN_VERSION = '4.35.0'

export const ALLOWED_AXIOMS = new Set(['propext', 'Quot.sound', 'Classical.choice'])

const REQUIRED_THEOREMS = [
  // Vibe.Tone (5 headline: 24-slot ternary dock algebra)
  'conjDock_involutive',
  'dockCharge_conj',
  'dockCharge_bounded',
  // Vibe.Algebra (4 headline: cyclotomic Z[zeta_9] gap cubic)
  'zeta18_pow18_eq_one',
  'zeta18_unit_left',
  'gapSqZeta18_ne_zero',
  'gapSqZeta18_minpoly',
  // Vibe.Rule (29 headline: classical V1/light-cone, local gate unitarity, 2-adic SU(2) hypotheses, symbolic M_pair)
  'thm1_v1_eternal_stationarity',
  'thm1_light_cone_empty_outside',
  'thm2_coin_unitary_left',
  'thm2_coin_unitary_right',
  'thm2_halfCoin_sq_eq_coin',
  'thm2_halfCoin_unitary_left',
  'thm2_halfCoin_unitary_right',
  'thm2_fg_matrix_unitary',
  'thm2_odd_value_phase_unit',
  'thm2_mpair_zeta18_unitary_diag',
  'thm2_mpair_zeta18_unitary_off',
  'thm3_M_unitary_left',
  'thm3_M_unitary_right',
  'thm3_M_det_eq_four',
  'thm3_M_trace_eq_one',
  'thm3_M_cayley_hamilton',
  'thm3_M_pow_recurrence',
  'thm3_trace_M_pow',
  'thm3_traceSeq_odd',
  'thm3_W_infinite_order_su2',
  'thm3_W_infinite_order_psu2',
  'thm3_noncommuting_conjugate',
  'thm3_not_in_pin2',
  'thm3_commutator_frob_norm_sq',
  'thm4_mpair12_comp',
  'thm4_mpair12_unitary_left',
  'thm4_mpair12_unitary_right',
  'thm4_mpair12_swave_iter',
  'thm4_mpair12_transverse_iter',
  // Vibe.Geometry (14 headline: conditional cusp resistance & subluminality, explicit D_4 geometry + zero-straddling premise)
  'thm5_shell_exp_lower_bound',
  'thm5_resistance_exp_lower_bound',
  'thm5_resistance_strictly_increasing',
  'thm5_resistance_unbounded',
  'thm5_cusp_lateral_cumulative',
  'thm5_cusp_lateral_lt_shell',
  'thm6_strictly_subluminal',
  'thm_d4_root_system',
  'thm_d4_rank4_so4_isotropy',
  'thm_z4_fails_rank4_isotropy',
  'thm_d4_triangular_plaquette_geometry',
  'thm_d4_no_straddling_triangles',
  'thm_d4_triangle_halfspace_decomposition',
  // Vibe.Gauge (27 headline: Tier-C Spin(10), 3x3 Koide warp, EW m_gamma=0 & rho=1, Pati-Salam traces, Z_2 parity, axion 8/3)
  'thm7_charge_quantization',
  'thm7_anomaly_grav_u1',
  'thm7_anomaly_u1_cubic',
  'thm7_anomaly_su2_u1',
  'thm7_anomaly_su3_u1',
  'thm7_anomaly_su3_cubic',
  'thm7_witten_su2_even_all_gens',
  'thm7_weinberg_gut_three_eighths',
  'thm8_koide_two_thirds_iff_f4_root_ratio',
  'thm8_warp_koide_exact_identity',
  'thm8_warp_koide_ge_two_thirds',
  'thm8_warp_koide_eq_iff_uniform',
  'thm9_photon_exact_zero_mode',
  'thm9_z_boson_eigenmode',
  'thm9_custodial_rho_eq_one',
  'thm10_ps16_matches_spin10',
  'thm10_ps_trace_bl_zero',
  'thm10_ps_trace_t3L_sq',
  'thm10_ps_trace_t3R_sq',
  'thm10_ps_trace_bl_sq',
  'thm10_ps_trace_bl_t3R_orthogonal',
  'thm10_ps_trace_y_sq',
  'thm10_ps_matching_weights_from_traces',
  'thm10_dyadic_pow2_mod3',
  'thm11_matter_parity_all_16_fermions_odd',
  'thm11_matter_parity_preserved_by_126H',
  'thm13_axion_e_over_n_eight_thirds',
  // Vibe.Limits (15 headline: 3x3 Z_3 transfer gap, modular Z_N PQ dim, arbitrary-word Mat2Eis unitarity, B^T B Gram positivity)
  'thm14_z3_transfer_vacuum_eigenmode',
  'thm14_z3_transfer_excited_eigenmode',
  'thm14_z3_transfer_mass_gap_all_time',
  'thm14_z3_transfer_exp_suppression',
  'thm15_zn_pq_min_operator_dim',
  'thm15_z36_pq_dim_ge_18',
  'thm15_z36_pq_dim_ge_36',
  'thm15_mat2eis_dag_mul',
  'thm15_mat2eis_unitary_comp',
  'thm15_gateM_pow_unitary_all_lengths',
  'thm15_gateM2_unitary_left',
  'thm15_gateM2_pow_unitary_all_lengths',
  'thm15_eisWord_unitary_all_words',
  'thm16_gram_btb_positivity',
  'thm16_weighted_gram_positivity',
  // Vibe.SchurGap (15 headline: global Busemann Schur bound rho <= 13/21, lambda_gap >= 8/21, resistance bridge)
  'thm_schur_hermite_identity',
  'thm_schur_hermite_nonneg',
  'thm_schur_hermite_qpos',
  'thm_schur_antipodal_pair_identity',
  'thm_d4_root_lines_partition',
  'thm_d4_exact_moments',
  'thm_schur3_nonneg',
  'thm_schur4_simplex_nonneg',
  'thm_d4_moment3_le_9_S3',
  'thm_schur_majorant_bound_13_over_21',
  'thm_busemann_schur_global_bound',
  'thm_busemann_schur_sharp_at_d4_root',
  'thm_busemann_schur_cusp_axis_7_over_15',
  'thm_col_resistance_code_bridge',
  // Vibe.Uniqueness4D (17 headline: first-principles Coxeter 1956 4D classification & {3,4,3,4} uniqueness)
  'isPos_neg_exclusive',
  'thm_classify_spherical3',
  'thm_classify_spherical4',
  'thm_classify_euclidean4_unique',
  'thm_coxeter_classify_compact_4d',
  'thm_coxeter_classify_paracompact_4d',
  'thm_coxeter_classify_euclidean_4d',
  'thm_coxeter_classify_spherical5',
  'thm_coxeter_complete_finite_covolume_4d',
  'thm_coxeter_4d_counts',
  'thm_cell16_fails_rank4_isotropy',
  'thm_self_dual_regular_4polytopes',
  'thm_uniqueness_4d_flat_cusp_finite_covolume',
  'thm_uniqueness_4d_flat_cusp_and_self_dual_all_nat',
  'thm_uniqueness_4d_flat_cusp_and_finite_cell_all_nat',
  'thm_uniqueness_4d_all_four_invariants',
  'thm_uniqueness_4d_negative_controls',
  // Vibe.CoxeterTransport (15 headline: exact O^+(4,1; Z[sqrt(2)]) 5x5 transport, S R S = R, palindromic T/CP/CPT)
  'thm_coxeter_gram_and_center',
  'thm_central_inversion_properties',
  'thm_orth_group_mul',
  'thm_reflection_involution',
  'thm_reflection_preserves_twiceGram',
  'thm_conj_reflection',
  'thm_24_facets_geometry',
  'thm_24_facet_dirs_isomorphic_to_d4',
  'thm_coxeter_transport_preserves_lorentz',
  'thm_coxeter_transport_det_neg_one',
  'thm_coxeter_transport_antipodal_inverse',
  'thm_coxeter_word_lorentz_and_inverse',
  'thm_honeycomb_stream_antipodal_reversal',
  'thm_cusp_dock0_split_and_ratio',
  'thm_palindromic_beat_T_CP_CPT',
  // Vibe.FockBeat (18 headline: Z[zeta_9][1/6] Fock space, Scale-2 commutation, 8-layer U unitarity, |V_1>, Q, Lieb-Robinson, concrete T/CP/CPT)
  'thm_fock_ring_and_gate_identities',
  'thm_fock_inner_support_indep',
  'thm_fock_inner_sesquilinear',
  'thm_fock_elementary_unitaries',
  'thm_fock_unitary_iter_all_time',
  'thm_fock_coxeter_parity_equivariance',
  'thm_fock_honeycomb_config_symmetries',
  'thm_fock_scale2_K_MPair_comm',
  'thm_fock_scale2_K_MMeet_comm',
  'thm_fock_scale2_MPair_MMeet_comm',
  'thm_fock_scale2_core_unitary_and_comm',
  'thm_fock_beat_unitary_all_time',
  'thm_fock_sym_beat_unitary_all_time',
  'thm_fock_v1_quantum_stationarity',
  'thm_fock_charge_conservation_all_time',
  'thm_fock_lieb_robinson_light_cone',
  'thm_fock_beat_T_CP_CPT',
  'thm_fock_chiral_witness_C_P_violation',
  // Vibe.Chirality (17 headline: order-1152 W(F_4), unconditional k*=4 achirality, chiOddPoly, global W(F_4)^+ covariance)
  'thm_f4_simple_reflections_orthogonal_and_det',
  'thm_f4_coxeter_relations',
  'thm_wf4_action_orthogonal_and_bijective',
  'thm_wf4_semidirect_order_1152',
  'thm_wf4_generated_by_simples_and_proper_gens',
  'thm_wf4_det4_transformation',
  'thm_f4_24_reflection_hyperplanes',
  'thm_k3_pointwise_improper_stabilizer',
  'thm_achiral_k1',
  'thm_achiral_k2',
  'thm_achiral_k3',
  'thm_chiOddPoly_transformation_laws',
  'thm_chiOddPoly_vanishes_k_le_3',
  'thm_k4_chiral_witnesses_sharp',
  'thm_individual_C_and_P_broken_CP_exact',
  'thm_abstract_canonical_orbit_sign_law',
  'thm_phiOdd_phase_unit_and_covariance',
  // Vibe.CuspGrowth (17 headline: right-angled O^+(4,1) Cartier-Foata recurrence, unconditional N_{D+1} >= 18 N_D & Geometry.lean discharge)
  'thm_facet_gram_right_angled',
  'thm_orthogonal_reflections_commute',
  'thm_cusp_layer_stabilizer_exact',
  'thm_wall_hyperplane_exact',
  'thm_direct_o41_ball_shells_0_1_2',
  'thm_24cell_clique_fvector',
  'thm_24cell_foata_matrix_uniform',
  'thm_foata_exact_initial_values',
  'thm_foata_cubic_recurrence',
  'thm_wall_cusp_eq_cuspLateralLinks',
  'thm_cusp_growth_ge_18',
  'thm_cusp_and_ball_growth_rate_bounds',
  'thm_unconditional_cusp_shell_exp',
  'thm_unconditional_resistance_exp',
  'thm_unconditional_resistance_unbounded',
  'thm_unconditional_wall_lt_cusp_shell',
  'thm_unconditional_cusp_strictly_subluminal',
  // Vibe.Quantum (15 headline: C_{1/2}, M_meet^diff, 2-adic normSq != 2, E-QTM-0204 6x6 splitter, E-QTM-0205 36/36 Z_6^2 + 24/24 S_4 envariance)
  'thm_qtm_halfCoin_det_and_sq',
  'thm_qtm_zeta6_braiding_and_strang',
  'thm_qtm_mMeetDiff_unitary_and_order3',
  'thm_qtm_mMeetDiff_weights_and_eigenmodes',
  'thm_qtm_two_inert_mod9',
  'thm_qtm_no_eis_normSq_eq_two',
  'thm_qtm_0204_splitter_layers_unitary',
  'thm_qtm_0204_splitter_composite_unitary',
  'thm_qtm_0204_splitter_balanced_ports',
  'thm_qtm_0204_mach_zehnder_recombination',
  'thm_qtm_0205_psi2_schmidt_and_z6x6_envariance',
  'thm_qtm_0205_fine_graining_to_psi4',
  'thm_qtm_0205_s4_envariance_general',
  'thm_qtm_0205_s4_all_24_permutations',
  'thm_qtm_0205_reduced_density_matrix_scalar',
  // Vibe.BreakthroughAlgebra (21 headline: BT2 Combes-Thomas SOS, BT3 L_7/molecule/su(9), BT4A Cayley SMG, BT4B symbolic Z[zeta_9] Nelson-Barr)
  'thm_bt2_cell24_triangles_and_gram',
  'thm_bt2_a24_plus_4I_pos_semidef',
  'thm_bt2_a24_min_eigenvector_neg4',
  'thm_bt2_plaquette_tilted_hessian_sos',
  'thm_bt2_combes_thomas_cubic_majorant',
  'thm_bt2_combes_thomas_mass_gap_margin',
  'thm_bt2_d4_z4_bivector_ratio_two',
  'thm_bt3_catalyst_L7_trace_and_unitarity',
  'thm_bt3_catalyst_L7_infinite_order',
  'thm_bt3_eisenstein_molecule_exact',
  'thm_bt3_dfs_S12_S23_dense_su2',
  'thm_bt3_dfs_6spin_casimir_sector_and_su9_dims',
  'thm_bt4a_cayley_14_terms_and_closed_form',
  'thm_bt4a_smg_ground_state_and_frustration_free',
  'thm_bt4a_smg_minpoly_and_spectrum_multiplicities',
  'thm_bt4a_smg_sos_positivity_and_unique_ground_state',
  'thm_bt4a_smg_zero_bilinear_contamination_and_condensate',
  'thm_bt4b_nelson_barr_4x4_symbolic',
  'thm_bt4b_nelson_barr_5x5_symbolic',
  'thm_bt4b_nelson_barr_concrete_witnesses',
  'thm_bt4b_nelson_barr_cp_broken_jarlskog_witness',
  // Vibe.Countermodels (14 headline: symmetry persistence, 0_D vs 0_V, rule census, octonion Degen 8-sq, 5-universe separation)
  'thm_cm_general_stabilizer_preservation',
  'thm_cm_two_site_symmetric_beat_fixes_zero',
  'thm_cm_symmetric_totality_orbit_invariant',
  'thm_cm_two_zeros_separation',
  'thm_cm_central_trinomial_counts',
  'thm_cm_two_site_rule_census',
  'thm_cm_countermodel_singleton',
  'thm_cm_countermodel_1d_c2',
  'thm_cm_countermodel_free_tn_and_on',
  'thm_cm_countermodel_octonion_nonassociative',
  'thm_cm_countermodel_a4_and_b4_roots',
  'thm_cm_countermodel_euclidean_3433',
  'thm_cm_countermodel_static_vacuum_achiral',
  'thm_cm_five_competing_universes_separation',
  // Vibe.ParityUniqueness (14 headline: D_n self-duality n=4, {3,4,3,4} parity uniqueness, connected J=L o C, 2T polar duality, torsor)
  'thm_pu_dn_self_dual_iff_four',
  'thm_pu_dn_facet_vertex_uniformity_iff_four',
  'thm_pu_coxeter_character_even_p',
  'thm_pu_gram_det_343p',
  'thm_pu_parity_and_finite_covolume_uniquely_force_3434',
  'thm_pu_class_swap_left_involution_and_parity',
  'thm_pu_infinite_mesh_J_config_neutrality',
  'thm_pu_infinite_mesh_involutive_neutrality',
  'thm_pu_witness_C_odd_and_L_breaks_PhiOdd',
  'thm_pu_hurwitz_2t_closure_and_order_24',
  'thm_pu_q8_and_h_generate_2t',
  'thm_pu_2t_polar_facet_normal_duality',
  'thm_pu_even_parity_t4_shortest_is_d4',
  'thm_pu_torsor_chart_independence',
  // Vibe.CausalFoliation (11 headline: S = R o E_swap, Tomonaga-Schwinger foliation invariance bridged to fockBeat, microcausality, Q & D)
  'thm_cf_facet_pairing_free_involution',
  'thm_cf_edge_swap_involution_and_comm',
  'thm_cf_stream_eq_rev_comp_edge_swap',
  'thm_cf_on_site_commutes_with_rev_and_disjoint_edge',
  'thm_cf_beat_factorization_R_Eswap_W',
  'thm_cf_tomonaga_schwinger_foliation_invariance',
  'thm_cf_valid_cut_lipschitz_and_diamond',
  'thm_cf_vibe_causal_foliation_invariance',
  'thm_cf_spacelike_microcausality',
  'thm_cf_activity_zero_iff_v1',
  'thm_cf_edge_swap_conserves_Q_and_D',
  // Vibe.SpectralSharp (12 headline: 217-clique RACG Schur bound rho <= 335/28 < 12, upward-only Rayleigh compression, (11,12) bracket)
  'thm_ss_reciprocal_edge_amgm',
  'thm_ss_finite_reciprocal_schur_bound',
  'thm_ss_d4_comm_cliques_and_transitions',
  'thm_ss_foata_detailed_balance',
  'thm_ss_three_rational_row_sums',
  'thm_ss_spectral_radius_lt_12',
  'thm_ss_normalized_gap_gt_half',
  'thm_ss_refined_3rat_bound',
  'thm_ss_racg_subgraph_schur_bound',
  'thm_ss_stratum_rayleigh_exact',
  'thm_ss_rayleigh_lower_gt_11',
  'thm_ss_spectral_bracket_11_12',
  // Vibe.BallisticDoublon (12 headline: O^+(4,1) convexity, Cholesky H_2>=2, antipodal-free disjoint-support Gram, exact P=0 M_meet doublon)
  'thm_bd_twiceForm_baseCenter_and_height',
  'thm_bd_coxeter_antipodal_sum_six',
  'thm_bd_hyperbolic_height_convexity',
  'thm_bd_word_height_pure_even_integer',
  'thm_bd_frontier_no_antipodal_arrival_pair',
  'thm_bd_ballistic_recurrence_strict_growth',
  'thm_bd_ballistic_no_periodic_compacton',
  'thm_bd_coin_strict_outward_transmission',
  'thm_bd_frontier_leakage_exact_eigenvalues',
  'thm_bd_doublon_eigenvalue_unit_modulus',
  'thm_bd_doublon_infinite_line_eigenstate',
  'thm_bd_doublon_exact_norm_and_ipr',
  // Vibe.HolographicCode (9 headline: S_3-triality W(F_4) covariance, [[24,1,8]]_3 & [[24,0,6]]_3 isotropy/rank/witnesses, D_4 CSS obstruction)
  'thm_hc_wf4_generators_match_chirality',
  'thm_hc_s3_clifford_homomorphism',
  'thm_hc_orthogonal_block_decomposition',
  'thm_hc_w9_weight4_vs_weight6_split',
  'thm_hc_code_24_1_8_stabilizer_valid',
  'thm_hc_code_24_1_8_wf4_covariant',
  'thm_hc_code_24_1_8_triality_bulk_logical',
  'thm_hc_code_24_0_6_lagrangian_wf4_covariant',
  'thm_hc_native_d4_css_obstruction',
  // Vibe.HolographicCodeExt (9 headline: Darboux completeness, W(F_4) orbit collapse, 5-uniformity, d=6, 536,155 erasures, d=8, |In_H|<=3, HaPPY pushing/tower)
  'thm_hce_darboux_dual_basis_and_completeness',
  'thm_hce_wf4_orbit_collapse_5_and_7',
  'thm_hce_5uniform_bulk23_and_pure24',
  'thm_hce_pure24_exact_distance_6',
  'thm_hce_bulk23_all_7erasure_recovery',
  'thm_hce_bulk23_exact_distance_8',
  'thm_hce_3434_height_parity_and_inward_le_3',
  'thm_hce_bulk23_dock_isometric_pushing',
  // Vibe.D4MassGap (13 headline: D_4 1D-axial RP & Perron 4+4sqrt(7), SU(2) vMF & W_1 > 2.51x BE, H_12 arboricity 32/11, BFS ratio, A_2 Pieri SU(3) W_1 & axial contraction)
  'thm_mg_d4_pos_roots_and_frozen_rp',
  'thm_mg_unfixed_L12_and_axial_M11_blocks',
  'thm_mg_axial_perron_eigenvector_and_bracket',
  'thm_mg_su2_vmf_spectral_gap_and_variance_identities',
  'thm_mg_dobrushin_power_and_geometric_decay',
  'thm_mg_d4_axial_dobrushin_instantiation',
  'thm_mg_h12_graph_and_3forest_partition',
  'thm_mg_h12_exact_fractional_arboricity_32_over_11',
  'thm_mg_bfs_polymer_step_ratio_all_n',
  'thm_mg_d4_tetrahedra_per_triangle_eq_3',
  'thm_mg_su3_closed_form_w1_beyond_be',
  'thm_mg_su3_axial_dobrushin_instantiation',
  // Vibe.SpectralSharpExt (9 headline: Depth-2 19-state/23-flag Nagnibeda <= 387141227/33670000 < 11.5, Q_3 zero-cascade, 57-orbit CF 1-step > 913/80 = 11.4125)
  'thm_sse_wf4_automorphisms_and_216_cliques',
  'thm_sse_depth2_automaton_and_shell_growth',
  'thm_sse_depth2_flag_reciprocity',
  'thm_sse_depth2_nagnibeda_upper_bound',
  'thm_sse_depth2_subgraph_schur_bound',
  'thm_sse_q3_link_and_zero_cascade',
  'thm_sse_cf_57_orbits_and_exact_word_sum',
  'thm_sse_cf_lower_bound',
  'thm_sse_combined_spectral_bracket',
  // Vibe.CompositeTrion (9 headline: Z[omega][1/7] k=3 Sym^3 trion IPR=9/32, Z[zeta_9] cot^2(pi/18) cubic, flat-D_4 excision pocket, depressed-cubic holographic rate)
  'thm_ct_trion_eigenvalue_and_ratio',
  'thm_ct_trion_gate_and_collision_modes',
  'thm_ct_trion_shift_pullback_exact',
  'thm_ct_trion_infinite_line_eigenstate',
  'thm_ct_trion_norm_contact_and_ipr',
  'thm_ct_trion_gap_separation',
  'thm_ct_mpair_gap_margin',
  'thm_ct_hyperbolic_excision_pocket',
  'thm_ct_holographic_rate_depressed_cubic',
  // Vibe.D4MassGapExt (11 headline: Alt-x0+planes forest RP/M88/Lambda_Alt < 4+4sqrt(7), SU(3) convex-hull/Cardano/K<=2 Pieri, SU(2) chordal & 2-link wedge contraction)
  'thm_mge_alt_x0_planes_forest_rp_and_acyclic',
  'thm_mge_alt_x0_planes_quotient_M88_structure',
  'thm_mge_alt_x0_planes_spectral_bound_and_contraction',
  'thm_mge_su3_staple_convex_hull_algebraic',
  'thm_mge_su3_maximal_torus_and_cardano_invariants',
  'thm_mge_su3_weyl_dim_and_k2_casimir_spectrum',
  'thm_mge_su3_pieri_branching_and_weight_sectors',
  'thm_mge_su2_chordal_region1_and_region3_bounds',
  'thm_mge_su2_wedge_coverage_and_block_matrix',
  'thm_mge_su2_wedge_dobrushin_contraction',
  // Vibe.DynamicalHolography (10 headline: W11 dynamical holography bridge & W10 B_1 d^(0)=40 / B_2 d^(0)>=98 / C_0 r=3 zero-loss & r=4 threshold)
  'dh_mpair_trivial_on_code',
  'dh_monomial_fock_clifford_classification',
  'dh_single_edge_wf4_nogo',
  'dh_ustar_and_unn_symplectic_covariant',
  'dh_floquet_and_boundary_lift_algebra',
  'dh_dock_clifford_uniform_and_streaming_audit',
  'dh_happy_b1_d40_and_b2_d98',
  'dh_b1_single_cone_threshold',
  'dh_cusp_d0_gauss_law_and_dge1_cliques',
  'dh_b1_stabilizer_code_contraction_invariants',
  // Vibe.UniversalityObstructions (7 headline: Wave-5 Track 1 Turing & QTM universality obstructions)
  'thm_univ_z216_parity_and_role_multiset_all_time',
  'thm_univ_dispersion_floor_and_rapidity_nogo',
  'thm_univ_mpair_ceiling_and_role_pigeonhole',
  'thm_univ_yb_crossing_and_dim_ceiling',
  'thm_univ_unitary_halting_nogo_and_w0_clearance',
  'thm_univ_geodesic_2plane_and_junction_cap',
  'thm_univ_mod2_triality_and_l7_bragg_gap',
  // Vibe.StandardModelCore (6 headline: Wave-5 Standard Model exact algebraic pillars)
  'thm_sm_anomaly_cancellation_and_z6_quotient',
  'thm_sm_so5_custodial_rho_one_and_center_parity',
  'thm_sm_pure_zomega_slab_ir_light_mass',
  'thm_sm_asl23_two_transitivity_and_oh_triality_obstruction',
  'thm_sm_ckr_3d_bosonization_and_fermion_exchange',
  'thm_sm_cusp_shell_recurrence_and_baryon_charge',
  // Vibe.StandardModelMathlib (10 headline: Canonical Mathlib v4.35.0 continuous/matrix/ZMod/D4-triality/2T_R proofs)
  'thm_ml_pure_ternary_odd_dim_parity_obstruction',
  'thm_ml_ternary_qutrit_power_odd',
  'thm_ml_so5_custodial_rho_eq_one_real',
  'thm_ml_su3w_custodial_violation_real',
  'thm_ml_su3w_unitary_and_zeta18_complex',
  'thm_ml_z6_sm_quotient_and_baryon_quantization',
  'thm_ml_steinberg_cubic_and_zeta18_gap_real',
  'thm_ml_d4_outer_triality_fprim_det',
  // Vibe.NoContraction (3 headline: no bijection of a finite metric space is a strict contraction)
  'thm_ms_no_strict_contraction_of_surjective',
  'thm_ms_reversible_no_global_contraction',
  'thm_ms_reversible_some_pair_not_shrunk',
  // Vibe.PairRules (10 headline: the 24 conservative reversible pair rules, 12 classes, vacuum/D/swap coincidence, inverses)
  'pr_mem_allPairs',
  'pr_table_sumPres',
  'pr_table_code',
  'pr_code_table',
  'pr_rule_codes_eq',
  'thm_pair_rules_card',
  'pr_rule_of',
  'thm_pair_rule_classes',
  'thm_pair_rule_vacuum_iff',
  'thm_pair_rule_inverse',
  // Vibe.Compute.PairRuleLink (2 headline: bridges of Generated/PairRuleTable, the code's pair index and 24 rule tables equal PairRules)
  'gen_pair_tones_eq',
  'gen_pair_rules_eq',
  // Vibe.PartitionedStep (2 headline: the partitioned global step is a charge-conserving bijection)
  'thm_cf_partitioned_block_global_invariants',
  'thm_cf_partitioned_rule_step_bijective',
  // Vibe.Compute.Round (4 headline, L02: the round over any graph and schedule is an Equiv.Perm keeping Q, D and negation; confined)
  'thm_cmp_round_perm_charge_negation',
  'thm_cmp_pair_rule_perm',
  'thm_cmp_recurrence_is_periodic',
  'thm_cmp_confined_period',
  // Vibe.QuantumGates (3 headline: the bare beat's meeting is unitary, the 2/3 role-SWAP, the Sym^3 CZ is exactly -1)
  'thm_q_meet_gates_unitary',
  'thm_q_role_swap_two_thirds',
  'thm_q_sym3_cz_minus_one',
  // Vibe.QuantumBoundary (2 headline: the dephased unitary is doubly stochastic, the dephased line coins)
  'thm_q_dephased_unitary_doubly_stochastic',
  'thm_q_dephased_line_coin',
  // Vibe.QuantumMemory (2 headline: the code spaces U's layers keep, and the layer that breaks the DFS)
  'thm_q_code_space_invariant',
  'thm_q_pair_mixer_breaks_dfs',
  // Vibe.LineScattering (7 headline: the one-line S-matrix of bare U as an identity in the momenta)
  'thm_line_mode_eigenvector',
  'thm_line_s_is_yang',
  'thm_line_opposite_reflects',
  'thm_line_spectator_symmetric',
  'thm_line_yang_baxter_one_tone',
  'thm_line_mixed_tone_defect',
  'thm_line_opposite_between_factorizes',
  // Vibe.Compute.LineScatteringExt (17 headline, L13: det(left) factors and is nonzero on the curve, S unique there, the rapidity identities, the bridge to UniversalityObstructions' 2-to-1 law, door B)
  'thm_lsx_det_left_factor',
  'thm_lsx_det_left_nonzero_point',
  'thm_lsx_s_unique',
  'thm_lsx_s_unique_field',
  'thm_lsx_im_product',
  'thm_lsx_rapidity_square',
  'thm_lsx_rapidity_square_injective',
  'thm_lsx_rapidity_nonzero',
  'thm_lsx_equal_rapidity_iff',
  'thm_lsx_velocity_rapidity',
  'thm_lsx_rapidity_bridge',
  'thm_lsx_equal_velocity_iff',
  'thm_lsx_doorb_orientations',
  'thm_lsx_doorb_symmetric_diffracts',
  'thm_lsx_doorb_coincidence',
  // Vibe.WireInvariant (11 headline: passenger laws of the 3-cycle wire rules and the Kleene no-go they give)
  'thm_wire_bca_passengers',
  'thm_wire_cab_passengers',
  'thm_wire_cab_id_backward',
  'thm_wire_cab_id_no_forward',
  'thm_wire_bca_rays',
  'thm_wire_cab_rays',
  'thm_wire_cab_id_left_ray',
  'thm_wire_bca_no_neg',
  'thm_wire_cab_no_neg',
  'thm_wire_bca_no_min_max',
  'thm_wire_cab_no_min_max',
  // Vibe.Compute.SecondOrderZ3 (9 headline, L18: second-order Z3 waves are bijective for every f, exactly time-reversible, superpose for linear laws, and the front tone is the geodesic count mod 3)
  'thm_soz3_time_reversal',
  'thm_soz3_step_bijective',
  'thm_soz3_slice_pairs_permuted',
  'thm_soz3_linear_superposition',
  'thm_soz3_square_breaks_superposition',
  'thm_soz3_light_cone',
  'thm_soz3_front_geodesic_count',
  'thm_soz3_front_all_laws',
  'thm_soz3_front_simple_graph',
  // Vibe.Compute.Boundary (10 headline, L10: M9 A20 closed-box no-repair and return, A21 Landauer export, A22 the D theorem, A23 Z3 superposition)
  'thm_cmp_finite_perm_return',
  'thm_cmp_closed_box_no_repair',
  'thm_cmp_export_injective',
  'thm_cmp_landauer_export',
  'thm_cmp_d_theorem_abstract',
  'thm_cmp_d_theorem',
  'thm_cmp_d_no_repair_of_erase',
  'thm_cmp_z3_superposition',
  // Vibe.Compute.Association (6 headline, L06: M7 A18 the completion bound D(c) - D(p) >= |Q(c) - Q(p)| with equal parity and the erase/flip no-go for the 8 vacuum-fixing rules, A19 closed-box coincidences are transient)
  'thm_cmp_completion_charges',
  'thm_cmp_vacuum_rule_completion_bound',
  'thm_cmp_no_erase_flip_completion',
  'thm_cmp_vacuum_rule_no_erase_flip',
  'thm_cmp_closed_coincidence_transient',
  'thm_cmp_closed_box_completion_transient',
  // Vibe.Compute.RuleCensus (12 headline, L03: B1 coincidences and time reversal, B2 passenger laws and sided closures, B3 the 72 M6 cells, WireInvariant.T and Tone, with bridges of Generated/RuleCensus)
  'gen_rule_census_meta_eq',
  'gen_rule_census_passengers_eq',
  'gen_rule_census_cells_eq',
  'gen_rule_census_closures_eq',
  'thm_rule_census_vacuum_classes',
  'thm_rule_census_time_reversal',
  'thm_rule_census_passengers',
  'thm_rule_census_sided_closure',
  'thm_rule_census_cells',
  'thm_rule_census_blind',
  'thm_rule_census_wire_cells',
  'thm_rule_census_wire_tone_equiv',
  // Vibe.Compute.LinesMeetOnce (7 headline, L12: Q3c point 1 / A13, two lines of the whole mesh meet at most once, from make's lines through c_0, with bridges of Generated/BeatSlots)
  'thm_lines_meet_once_at_dock',
  'thm_lines_meet_once_lorentz',
  'thm_lines_meet_once',
  'gen_beat_roots_eq',
  'gen_beat_opposite_eq',
  'gen_beat_lines_eq',
  'gen_beat_line_centers_eq',
  // Vibe.Compute.BeatLink (L15: bare-beat.ts is the Lean Fock beat on the declared 860-state family, roles 0 and 1; B6 the Q0 gates there; bridges of Generated/BareBeat)
  'gen_bare_beat_coeffs_eq',
  'gen_bare_beat_layers_eq',
  'gen_bare_beat_family_eq',
  'gen_bare_beat_beat_eq',
  'gen_bare_beat_neighbours_eq',
  'gen_bare_beat_chiral4_eq',
  'thm_beat_link_family',
  'thm_beat_link_q0_gates',
  // Vibe.Compute.Canon (14 headline, L22: PairRules, PartitionedStep, the L02 round and NoContraction restated in Mathlib terms, each with a bridge to the core statement; the 24 rules as a Subgroup of Equiv.Perm of card 24, the 12 classes as orbits of the swap-and-negation Klein group; the M1 audit's corrected no-collapse claim)
  'thm_canon_rule_group_iff_core',
  'thm_canon_rule_group_card',
  'thm_canon_rule_group_gen',
  'thm_canon_klein',
  'thm_canon_orbit_iff_core',
  'thm_canon_rule_classes',
  'thm_canon_block_eq_core',
  'thm_canon_block_perm',
  'thm_canon_round_perm',
  'thm_canon_no_strict_contraction',
  'thm_canon_no_contraction_int_iff',
  'thm_canon_bijection_no_collapse',
  // Vibe.Compute.SpinOneQ2R (10 headline, L07: M2 A2 an energy-keeping involutive local rule on any schedule of independent sets of any finite SimpleGraph keeps E, is a bijection and is undone by the reverse round, Delta 0 keeps D and a D-changing rule there is chiral; A3 odd degree freezes the vacancy-free Ising limit, a vacancy move needs Delta = J k with |k| <= degree; bridge of Generated/SpinOneQ2R)
  'thm_q2r_move_local',
  'q2rSetStep_involutive',
  'q2rEnergy_setStep',
  'thm_q2r_round_general',
  'thm_q2r_round',
  'thm_q2r_delta_zero_keeps_d',
  'thm_q2r_delta_zero_chiral',
  'thm_q2r_odd_degree_frozen',
  'thm_q2r_vacancy_needs_ratio',
  'gen_q2r_move_eq',
  // Vibe.Compute.CoverDistance (15 headline, L20: A32 for any graph covering map: walks lift uniquely, quotient distance <= cover distance and equal when 2 d <= L (loop systole), injective on balls with 2r < L, induced-graph ball isomorphism when 2r + 1 < L, the lower-bound logic L >= 2r + 1 / 2r + 2 and the lab's L = 2r + 2 or 2r + 3 rule, sharpness at L, and what the surface_limited systole gate reads)
  'thm_cover_exists_lift',
  'thm_cover_lift_unique',
  'thm_cover_dist_le',
  'thm_cover_dist_eq',
  'thm_cover_injOn_ball',
  'thm_cover_adj_ball',
  'thm_cover_ball_iso',
  'thm_cover_lifts_of_injOn',
  'thm_cover_lifts_of_ball_embeds',
  'thm_cover_systole_le',
  'thm_cover_systole_sharp',
  'thm_cover_dist_gap',
  'thm_cover_systole_even',
  'thm_cover_systole_odd',
  'thm_surface_limited_reads',
  // Vibe.Compute.SpeciesTransport (7 headline, L04: A4 the M6 no-feedback lemma on any graph and schedule, the pull-back lemma, B15 the lemma table over the 24 species cells and genTable, A5 output copy and no Kleene gate on the 12 occupancy-blind cells, A25 M10 P2 a point mutation marks exactly one cell)
  'thm_species_transport',
  'thm_species_pull_back',
  'thm_species_output_copy',
  'thm_species_no_kleene',
  'thm_species_transport_cells',
  'thm_species_blind_cells',
  'thm_species_point_mutation',
  // Vibe.Compute.Resonance (10 headline, L17: M8 A29 the Lucas front on {4,4} and {6,3} for every t >= 1 and every law with h 0 = 0, lit(t) = k (L3(t) - 1) with k = 4, 6, shells of k t tiles, walk distance = taxicab / hexagonal norm, Lucas's count of C(n, k) not divisible by 3, base 2 fails; A30 a uniform start stays uniform on any degree-p graph and returns exactly at multiples of 4, 6, 3 as p + sigma = 0, 1, 2 mod 3)
  'thm_res_lucas_count',
  'thm_res_lit_of_front',
  'thm_res_square_distance',
  'thm_res_square_lucas_front',
  'thm_res_tri_distance',
  'thm_res_tri_lucas_front',
  'thm_res_lucas_base_two_fails',
  'thm_res_uniform_field',
  'thm_res_uniform_mode',
  'thm_res_uniform_period_injective',
  // Vibe.Compute.Frontier (9 headline, I02: level 4 L4-Exact; the discovered-graph wave equals the whole-graph field, the front lights exactly the states with a geodesic count nonzero mod 3, and the code's read-back is a shortest path when no Lucas hole lies inside the goal's distance)
  'thm_frontier_discovered_field',
  'thm_frontier_lights_iff',
  'thm_frontier_never_early',
  'thm_frontier_unreachable_dark',
  'thm_frontier_readback_shortest',
  'thm_frontier_readback_earlier',
  'thm_frontier_readback_lucas',
  'thm_frontier_isDist_simple_graph',
  'thm_frontier_readback_simple_graph',
  // Vibe.Compute.Charge (8 headline, L05: A24 M10 P1, Q_rel conserved and of one sign on b = +-1, no copy without food on all 56 quiet cells, copies bounded by charge or species counts with food; I-a4 N(t) <= |Q_rel| <= 2 N(0), a lit frontier of width w needs w <= |Q_rel|, species cells never grow)
  'thm_cmp_relcharge_conserved',
  'thm_cmp_relcharge_one_sign',
  'thm_cmp_offcount_charge_bound',
  'thm_cmp_species_never_grow',
  'thm_cmp_copies_need_charge',
  'thm_cmp_copies_need_species',
  'thm_cmp_quiet_cells',
  'thm_cmp_no_copy_without_food',
  // Vibe.Compute.FiniteInteractionWire (6 headline, L09: A8 the brick line is the ray grid, the deficit step, finitely many interactions for every finite start of any sum-keeping rule with a one-sided wire on b = +-1, free flight after them, and all 8 one-sided-wire cells)
  'thm_fiw_ray_bridge',
  'thm_fiw_deficit_two_steps',
  'thm_fiw_grid_finite',
  'thm_fiw_line_finite',
  'thm_fiw_free_flight',
  'thm_fiw_wire_cells',
  // Vibe.Compute.FiniteInteractionSpecies (6 headline, L08: A7 the species cells T2 to T5 on the brick line finish interacting by round w - 2 from a start of width w, 4t + 2 <= w in T2/T3, 2t + 2 <= w in T4 (outside the cavity) and T5, from L04's transport; T0/T1 meet forever)
  'thm_fis_occupancy_meetings',
  'thm_fis_mover_meetings',
  'thm_fis_mirror_meetings',
  'thm_fis_static_meet_forever',
  'thm_fis_species_cells',
  'thm_fis_static_cells',
  // Vibe.Compute.Lumpability (14 headline, L11: M11 A26 a coarse conflict rules out every coarse rule, the padded-window and round-cone forms on any graph; A27 lone mover steps 1 to 4 on any graph, schedule and orientation (rule dichotomy from charge, track P^tau, split no-go, full-swap transport iff no split, decided by the deck quotient), step 5 deferred; B9 a kernel-checked witness for every non-identity rule, line schedule, b 2 to 4, tau 1 to 2 and reading map; bridges of Generated/Lumpability and Generated/PartitionedRing)
  'thm_lump_iff_no_conflict',
  'thm_lump_window_conflict',
  'thm_lump_round_window_conflict',
  'thm_lump_mate_path_orientation_free',
  'thm_lump_lone_rule_dichotomy',
  'thm_lump_lone_hypotheses_of_charge',
  'thm_lump_lone_track',
  'thm_lump_lone_split_nogo',
  'thm_lump_full_swap_transport',
  'thm_lump_split_decided_by_quotient',
  'thm_lump_line_witness_sound',
  'thm_lump_line_conflict_witnesses',
  'gen_lump_block_maps_eq',
  'gen_partitioned_ring_eq',
  // Vibe.Compute.KleeneCertificates (8 headline, L19: B4 the four one-law cells compute neg in a width-9 window and min, max in width-12 windows on the Lean brick round, every input, from the code's layouts; A9 the T5 counter ADD and SUB for every a : Int and n, from the register step on any matching; B5 the code's 162 cases; bridges of Generated/Kleene)
  'thm_kleene_neg_width_nine',
  'thm_kleene_min_max_width_twelve',
  'thm_kleene_register_move',
  'thm_kleene_register_stay',
  'thm_kleene_counter_add_sub',
  'thm_kleene_counter_cases',
  'gen_kleene_layouts_eq',
  'gen_kleene_counter_eq',
  // Vibe.Compute.MeshNoGo (7 headline, I05: level 4 L4-NoFeedback, a laid-out output's driving bit is one fixed cell's start bit, so in the 12 occupancy-blind cells its occupancy is one input's or a constant; L4-WriteImpossible, the transport test, so no 0/1 expand gate, gated write or merge write; the level-5 no-go in the 24 species cells, T0/T1/T4 driving layer still, T2/T3/T5 full-swap free flight; level 8 C5 species part, counts conserved and no point mutation marks two cells; all corollaries of L04 and L05)
  'thm_nogo_layer_transport',
  'thm_nogo_transport_test',
  'thm_nogo_no_hereditary',
  'thm_nogo_feedback_cells',
  'thm_nogo_write_impossible',
  'thm_nogo_species_cells',
  'thm_nogo_hereditary_cells',
  // Vibe.Compute.SelectSteer (13 headline, I04: level 6 Lemma P, a pinned read admits no selector at any L >= 2 levels and any score cells, the 18 T0/T3/T4/T5 cells pinned (T0 identity, T3 full swap, T4 still tone, T5 mover in free flight); Lemma X, no steering in T0 to T3 (occupancy fixes the read), presence pinned there, T4/T5 turn a value into presence, T1/T2 select on three cells, so every species cell has no steering or no selecting layout)
  'thm_select_no_selector_of_pinned',
  'thm_select_pinned_of_moved',
  'thm_select_pinned_of_fixed',
  'thm_select_fixed_cells',
  'thm_select_t4_still',
  'thm_select_t5_free_flight',
  'thm_select_pinned_cells',
  'thm_steer_none_of_occ',
  'thm_steer_none_blind_cells',
  'thm_steer_presence_blind_cells',
  'thm_select_t1_t2_select',
  'thm_select_value_presence_t45',
  'thm_select_steer_cells',
  // Vibe.StandardModelMathlib (dual Voronoi 24-cell, Villain SD, explicit SL(2,3) reps & 2T_R character table)
  'thm_ml_d4_dual_24cell_voronoi_kin',
  'thm_ml_d4_honeycomb_duality_and_villain_sd',
  'thm_ml_2tr_character_table_and_rank1_origin',
  'thm_ml_sl23_explicit_reps_and_character_table',
  // Vibe.LogicEmergence (8 headline: Logic of emergence & dynamical instantiations on Z_2^48, ZMod 6, D_4/3D_4, FockBeat bridge)
  'thm_le_bug1_e_invariance_vs_intermodel_counterexample',
  'thm_le_bug2_equiv_disjunction_counterexample_and_eqvgen_join',
  'thm_le_bug3_exogenous_measure_contradiction_and_pushforward_fix',
  'thm_le_strict_transitivity_and_ouroboros_collapse',
  'thm_le_constrained_asymmetry_and_non_transitivity',
  'thm_le_vibe_z2_parity_and_z6_quotient_emergence',
  'thm_le_vibe_d4_triality_torus_emergence',
  'thm_le_fockbeat_z2_48_emergence_bridge',
  // Vibe.PlebanskiDarkFlux (8 headline: Untwisted anomaly uniqueness, Z_3^DM x 2T_R stability, 24-cell Plebanski BF, NEC, Q_8 Witten parity, 3-smooth closure, W(F_4)^+ spin-2 uniqueness)
  'thm_untwisted_anomaly_uniqueness',
  'thm_vq2_dark_sector_stability',
  'pleb_simplex_wedge_identities',
  'thm_plebanski_24cell_simplicity_and_closure',
  'thm_nec_monotone_velocity_bound',
  'thm_q8_witten_z2_flux_parity',
  'thm_zero_veto_3smooth_closure',
  'thm_wf4_spin2_diffeo_uniqueness',
  // Vibe.ChiralUniversality (9 headline: k=1 obstruction, 144 orth pairs & C_4, order-4 rotations, Sym5, Sym15, global PCA, horosphere Z^2, parabolic disjointness, 3-pulse timing)
  'thm_chiral_k1_single_line_obstruction',
  'thm_wf4plus_orth_pair_orbit_and_c4_stabilizer',
  'thm_chiral_rot90_order4_and_equivariant',
  'thm_univ5_bijective_equivariant_conservative',
  'thm_strong15_launcher_and_unified_bijection',
  'thm_global_pca_bijection',
  'thm_horosphere_flat_z2_and_global_bijection',
  'thm_chiral_parabolic_disjointness',
  'thm_chiral_3pulse_modular_collision_avoidance',
  // Vibe.HolographicCodes (4 headline: [[11,1,5]]_3 ternary Golay CSS, [[12,1,4]]_3 hardware slice Darboux/k=1/d=4/220 erasures, bare leakage rates 4/15 & 44/135)
  'thm_hc_golay11_css_exact_distance_5',
  'thm_hc_slice12_symplectic_darboux_k1',
  'thm_hc_slice12_exact_distance_4_and_erasure',
  'thm_hc_slice12_bare_leakage_rates',
  // Vibe.TracklessEmergence (4 headline: 2-body chirality threshold, k_body >= w+1 reversible nucleation bound, L_trackless^(5) 5^24 bijection/equivariance/conservation, pure-P synthesis witnesses & global PCA bijection)
  'thm_trackless_2body_collision_threshold',
  'thm_reversible_nucleation_body_bound',
  'thm_trackless5_bijective_equivariant_conservative',
  'thm_trackless5_synthesis_witnesses_and_global_bijection',
  // Vibe.SpectralAndContours (9 headline: Rat reciprocal Schur, Depth-3 169-state/220-flag automaton & Aut reciprocity, Depth-3 spectral bracket < 42/1000, Gamma_24 72 C_4 / 832 C_6 + Z^3 horosphere distortion, parabolic word convexity, Parikh non-semilinearity, all-r D0L contour/addressing systems)
  'thm_sc_rat_reciprocal_schur_bound',
  'thm_sc_depth3_automaton_and_shell_growth',
  'thm_sc_depth3_220_flags_and_reciprocity',
  'thm_sc_depth3_nagnibeda_upper_and_subgraph_bound',
  'thm_sc_combined_spectral_bracket',
  'thm_sc_gamma24_nonchordality_and_cusp_horosphere',
  'thm_sc_parabolic_word_convexity',
  'thm_sc_parikh_non_semilinearity',
  'thm_sc_d0l_contour_systems',
  // Vibe.Compute.QuantumCoarse (10 headline, L16: Q6 on the 2-role Fock beat; A16 the lone split k e_(k_a, a) + f e_(k_opp a, opp a), weights 1/4 and 3/4, the walk to beat 3, no dock map that tells a lone vibe from an empty dock makes U, U^2 or U^3 a coarse function; A17 U fixes the vacuum and mixes a one-dock state in every sector of 1..24 excitations; B8 the four declared tone maps tied to DECLARED_TONE_MAPS by Generated/QuantumCoarse, three see a lone vibe, pairedSign blind and still no function under U)
  'thm_qc_lone_split',
  'thm_qc_lone_targets',
  'thm_qc_lone_walk',
  'thm_qc_lone_branch',
  'thm_qc_coarse_nogo',
  'thm_qc_monomial_only_vacuum',
  'gen_quantum_coarse_maps_eq',
  'thm_qc_declared_maps_lone',
  'thm_qc_declared_maps_nogo',
  'thm_qc_paired_sign_nogo',
  // Vibe.Compute.GateSetRank (6 headline, L21: B10 every Krylov degree of M8's mode table, 12 graphs x 2 laws, is the exact minimal-polynomial degree of A + sigma I on delta_0 over ZMod 3, from the code's tables in Generated/CertificatesKrylov; B7 partial: Q1's eight generators rebuilt in Lean from the S = 1 sector and equal to tripleGenerators, symmetric, traceless, on the rank-9 sector; the rank 80 of their Lie closure and B11 are follow-up items)
  'thm_gsr_krylov_degrees',
  'gen_gsr_krylov_degrees_eq',
  'gen_gsr_generators_eq',
  'thm_gsr_sector_projector',
  'thm_gsr_generators_in_sector',
  'thm_gsr_transpositions_involutive',
  // Vibe.Compute.ReversibleCounter3434 (11 headline: the counter rule's line map of code/compute/counter-ray.ts is a bijection of the 144 symbol pairs that fixes (0,0), keeps occupation and commutes with the port swap; k_s k_opp(s) = I on the code's 24 frames, which equal transport s; the stream after a line-local bijection is a global bijection on any cells; so U_rev = S o L is a bijection of all configurations. The homogeneous rule only: the system with the origin controller is not a bijection)
  'gen_counter_line_eq',
  'gen_counter_lines_eq',
  'gen_counter_frames_eq',
  'thm_counter_line_bijective',
  'thm_counter_line_vacuum',
  'thm_counter_line_conserves',
  'thm_counter_line_reflection',
  'thm_counter_frames_antipodal',
  'thm_stream_bijective',
  'thm_partitioned_bijective',
  'thm_counter_urev_bijective',
  // Vibe.Compute.CounterRay3434 (10 headline: the counter run on one ray Z with a driven origin, configurations as sparse particle lists; the list step is the cell-local ray step and stays sparse, also for driven beats and whole runs with free launch ports; free flight of particles in distinct cells and their lone moves (pulses, returns, marker bounce, 3-beat walkers); the step commutes with every shift; INC for every c: F at beat 0, G at 6, Fr absorbed at 4c, Gr at 4c+10, 4c+11 macro beats, counter c+1 after the odd exit beat at 4c+12; DEC for every c >= 1: H at 0, G at 10, Hr at 4c, Fr at 4c+6, 4c+7 macro beats, counter c-1 at 4c+8; c < 5 and c <= 5 by decide, larger c by free flight and one translated 9-beat window; an idle counter is fixed by every even number of beats; the local zero test)
  'thm_counter_ray_sparse',
  'thm_counter_ray_beat_sparse',
  'thm_counter_ray_beats_sparse',
  'thm_counter_ray_free',
  'thm_counter_ray_kinematics',
  'thm_counter_ray_shift',
  'thm_counter_ray_inc',
  'thm_counter_ray_dec',
  'thm_counter_ray_idle',
  'thm_counter_ray_zero_test',
  // Vibe.Compute.BennettCounter3434 (7 headline: Bennett's program (c1, c2, 0) -> (c1, c2 + 2 c1, 0) on the honeycomb for every (c1, c2): the coupled system U_sys (17-phase origin controller on cell 0, U_rev elsewhere) takes the encoded seed to the encoded result at haltEven in exactly 16 c1^2 + 8 c1 c2 + 60 c1 + 6 beats (6, 354, 746 on (0,2), (3,1), (5,1)); an inverse V undoes every beat of that run, V(U_sys x) = x along the run only, U_sys is not a bijection; the reduction: on configurations on the five rays U_sys is the glued 5-line system, rays meet only at the origin, cells of a ray distinct by Pell heights h_(n+2) = 6 h_(n+1) - h_n; the controller table read off controllerForward, bridged. One fixed program, not universality; added structure 12 symbols per port and one origin controller)
  'gen_bennett_controller_eq',
  'thm_bennett_reduction',
  'thm_bennett_ray_cells',
  'thm_bennett_glued',
  'thm_bennett_time',
  'thm_bennett_counter',
  'thm_bennett_reversal',
  // Vibe.Compute.CounterUniversality3434 (7 headline: every well-formed 3-counter program (inc j next, dec j next zero, halt) compiled by Lean's compile (equal to compileProgram of code/compute/counter-compiler.ts on the six bridged programs, not proved for the TS in general), 1 + 2n controller rows, runs forward on the honeycomb with U_rev on every other cell: one instruction per dispatch in 4c + 12 (inc), 2 (zero test) or 4c + 8 (dec) beats, n steps in the sum of those costs plus 2 for the start, from the encoded seed to the encoded seed; machine halts iff the controller reaches a halt row; undecidability only as a reduction with Minsky's theorem a stated hypothesis; Bennett's program an instance in bennettTime beats; compiler bridged on six programs. Forward only, no reversal; added structure 12 symbols per port, one origin controller, the program in the controller)
  'gen_counter_compiler_eq',
  'thm_universality_step',
  'thm_universality_glued',
  'thm_universality_honeycomb',
  'thm_universality_halting',
  'thm_universality_undecidable_of',
  'thm_universality_bennett',
  // Vibe.Compute.Coxeter3434 (7 headline: the {3,4,3,4} tiles as the group of the 24 facet reflections of the right-angled 24-cell over Z[sqrt 2]; s_g^2 = 1, (s_g s_h)^2 = 1 exactly when facets g and h share a 2-face, Gram values 2 r_g.r_h - 2; det s_g = -1; each color a perfect matching of Round.lean oriented shorter tile first; the round's mates compose to x -> x w, w = s_0 ... s_23; bridges of Generated/Coxeter3434: the lab space's commutation graph and forward color order. The Cayley graph = tile graph identification is the model, not proved)
  'thm_coxeter_gen_gram',
  'thm_coxeter_gen_relations',
  'thm_coxeter_tile_det',
  'thm_coxeter_tile_matching',
  'thm_coxeter_round_word',
  'gen_coxeter_commute_eq',
  'gen_coxeter_order_eq',
  // Vibe.Compute.CoxeterOrbit3434 (5 headline: trace w = 122590826658181 and w = s_0 ... s_23 has infinite order, so does the reversed round's w^-1, by an integer cone certificate over Z[sqrt 2] with Mathlib's integer-defined order (D (L w) = C L, C >= 0, column sums >= 2 D, so the cone's coordinate sum at least doubles per round); s_g s_h has infinite order for facets without a shared 2-face (integer coefficients p_k > q_k >= k on span(n_g, n_h)); orbits t -> x w^t injective; no power w^d, d >= 1, commutes with any of the 24 mirrors a round crosses (Lorentz invariance forces 2 w^d m = c m with c^2 = 4, the cone forces c >= 2^(d+1)); two free translated tones are paired at each matching position in at most one round, so in finitely many rounds (at most 24), with no exception set; both orders)
  'thm_coxeter_element_infinite_order',
  'thm_coxeter_dihedral_infinite_order',
  'thm_coxeter_orbit_injective',
  'thm_coxeter_orbit_no_invariant_mirror',
  'thm_coxeter_orbit_meetings_finite',
  // Vibe.Compute.FiniteInteraction3434 (5 headline: on {3,4,3,4} under the forward or reversed generator schedule, a rule moved by occupancy with sigma = swap carries a lone excitation from u to u W^t; from any start with n tiles off the background the interactions (round, position, tile) are finite, at most 24 n^2, all before some round N, and from N on every round is the free-flight round of fullSwap; the 6 cells of type T2, T3 satisfy it (the docstring's reading, argued in prose and not a headline statement: so no Turing machine from a finite start there); T0, T1 (occupancy static) meet forever on the tiles 1 and s_0)
  'thm_fi3434_lone_translated',
  'thm_fi3434_occupancy_finite',
  'thm_fi3434_species_cells',
  'thm_fi3434_static_meet_forever',
  'thm_fi3434_static_cells',
  // Vibe.Compute.LineEmbedding3434 (9 headline: a declared two-color schedule on facets a, b without a shared 2-face, parity orientation (det +1 leads on a, det -1 on b), other 22 colors idle; the cosets of the infinite dihedral group <s_a, s_b> are brick lines, embed a b r: 2k -> r (s_a s_b)^k, 2k+1 -> r (s_a s_b)^k s_a, injective, every tile on one line, lines partition the tiles; rounds commute with pulling back along any schedule morphism; on {3,4,3,4} the round of the schedule read on a line is the brick round of the pulled-back line, any rule, any rounds, any configuration elsewhere; the Kleene neg (width 9) and min, max (width 12) layouts and the T5 counter transfer by the embedding (counter: the one -1 of the whole honeycomb at embed (c + n) or embed (c - n), every other tile vacuum); any finite family of line configurations on distinct lines runs in parallel, no tone passes between lines; infinitely many distinct lines when a, b are not antipodal; the orientation is immaterial only for swap-symmetric rules, none of the 16 Kleene layouts has one)
  'thm_line_embedding_pullback',
  'thm_line_embedding_iso',
  'thm_line_embedding_round',
  'thm_line_embedding_kleene_neg',
  'thm_line_embedding_kleene_min_max',
  'thm_line_embedding_counter',
  'thm_line_embedding_parallel',
  'thm_line_embedding_many_lines',
  'thm_line_embedding_orientation',
  // Vibe.Compute.Associative3434 (5 headline: Potter SITDAC/ASC bit-slice maxdex/mindex, hole-skipping sibdex, corner-turn involution, {3,4,3,4} exponential capacity/log-diameter vs flat 4D, and exact 2-bitplane ternary SIMD algebra)
  'thm_asc_bit_slice_maxdex_exact',
  'thm_asc_sibdex_hole_skip_exact',
  'thm_asc_corner_turn_involution_and_match',
  'thm_asc_hyperbolic_capacity_and_log_diameter',
  'thm_asc_ternary_bitplane_simd_exact',
  // Vibe.CanonicalUVRule (6 headline: WP-1 GF(3)^2 edge-dual/Gauss, OS-RP T=B^T B all-power semigroup & unconditional Cayley-Pade Wick unitarity, bare/U_* kinematic limits, Gate U3 1152-element W(F_4) vs O_h & staircase normal dichotomy, and B-41 Bloch v_max^2=1/4 + 1/32 leak)
  'thm_uv_gf3_edge_dual_bijection_and_gauss',
  'thm_uv_os_reflection_positivity_gram_and_semigroup',
  'thm_uv_canonical_limit_bare_and_zeroveto',
  'thm_u3_euclidean_wf4_kills_dim4_lv_tensor',
  'thm_u3_discrete_beat_foliation_allows_dim4_cp_tensor',
  'thm_u3_b41_cusp_screen_leak_exact',
  // Vibe.FullSymmetryAndMinState (6 headline: Paper 0020 OP1 full 1152-element W(F_4) 5-symbol CA, OP2a binary small-weight obstructions & absolute-minimum |Sigma|=2 full-W(F_4) gate CA, OP2b purely curved hyperbolic rails & No-Horosphere Theorem, OP5 strict W(F_4)-isotropic Kari reduction without Moore-Myhill)
  'thm_op1_k4_handed_motif_regular_wf4_orbit',
  'thm_op1_full_wf4_rule_bijective_equivariant_conservative',
  'thm_op2_binary_small_weight_obstructions',
  'thm_op2_binary_min_state_full_wf4_rule',
  'thm_op2_purely_curved_hyperbolic_rails',
  'thm_op5_wf4_isotropic_kari_reduction',
  // Vibe.Fock.NineRoleState (4 headline: full 9-role Fin 9 Fock kernel matching test/universe.ts, isometric embed2To9 commuting with all 8 beat layers, all-time unitarity, Q + 18 species + Z_2^{216} parities with M_pair9 active, 1-hop Lieb-Robinson, T/CP/CPT)
  'thm_fock9_embed2_isometry_and_compat',
  'thm_fock9_beat_unitary_all_time',
  'thm_fock9_charge_and_role_conservation',
  'thm_fock9_lieb_robinson_and_tcpt',
  // Vibe.FoundationalKernelClosure (4 headline: GateSetRank B7 su(9) Lie rank 80 via ZMod 7 pivot inverses, Uniqueness4D real trig bridge 8 cos^2(pi/m)>=6, Coxeter3434.Tile<->Mat5 bridge, and unitary rank-1 Cayley-Herglotz + 1-body Kesten-McKay T_24/T_12 exclusion)
  'thm_fkc_gateset_su9_lie_rank_80',
  'thm_fkc_uniqueness4d_real_trig_bridge',
  'thm_fkc_coxeter3434_tile_mat5_bridge',
  'thm_fkc_ch5b_cayley_herglotz_no_embedded_bic',
  // Vibe.BornAndZeno (6 headline: WP-10 S_M-envariance unique 1/M, rational fine-grained Born weights, finite-N 1/N Chebyshev concentration, Bernoulli Quantum Zeno freezing, exact CHSH classical/Hall shared-past bounds vs 2sqrt(2), counting-vs-Born divergence)
  'thm_bz_envariance_unique_uniform_weight',
  'thm_bz_fine_grained_rational_born_rule',
  'thm_bz_finite_n_frequency_concentration',
  'thm_bz_quantum_zeno_freezing_bound',
  'thm_bz_chsh_classical_cap_and_shared_past_bound',
  'thm_bz_counting_vs_born_divergence',
  // Vibe.MultiBodyPersistence3434 (6 headline: hyperbolic ballistic dilution, open-sink active building necessity, C-odd value arrow eq zero, non-amenable boundary dominance >17/18, hierarchical macro-micro viability, NineRoleState conservation)
  'thm_mbp_hyperbolic_ballistic_dilution_bound',
  'thm_mbp_active_building_open_sink_necessity',
  'thm_mbp_c_odd_value_arrow_equilibrium_zero',
  'thm_mbp_nonamenable_boundary_dominance',
  'thm_mbp_hierarchical_macro_micro_viability',
  'thm_mbp_multibody_conservation_on_3434',
  // Vibe.TracklessAndSpectralClosure (6 headline: trackless SimulationContract, 4y^2+5y-3=0 spectral quadratic survivor & Depth-3/6 brackets, 2-stack PDA & 3D horosphere 4r^2+2, T4/T5/antipodal parallel lines, 26 open models ARS/braid/25^T causal-cone closure, Q3c 16^-d & Q4 symplectic lift vs bare-U leakage)
  'thm_tsc_trackless_simulation_contract',
  'thm_tsc_spectral_quadratic_survivor_test',
  'thm_tsc_two_pda_horosphere_contour',
  'thm_tsc_honeycomb_t4_t5_and_antipodal_lines',
  'thm_tsc_open_models_structural_closure',
  'thm_tsc_bare_u_q3c_and_q4_bounds',
  // Vibe.StandardModelPrecision (6 headline: D_4 Symanzik O(a^4) isotropy, QED Ward-Takahashi & 16-Weyl charge sum rules, Sirlin Delta_r / KK S,T,U decoupling, 3x3 unitary GIM cancellation, Pati-Salam 3B+L proton stability vs SO(10) M_X^4, D_4 tadpole & Z_V/Z_A)
  'thm_smp_d4_symanzik_o_a4_isotropy',
  'thm_smp_qed_ward_and_charge_quantization',
  'thm_smp_fcnc_gim_cancellation',
  'thm_smp_proton_ps_vs_so10_stability',
  'thm_smp_d4_tadpole_and_zv_za_identities',
  // Vibe.FlavorAndHiggsClosure (6 headline: diagonal Cabibbo wall vs 2x2 GST, Koide Q=2/3 & 2'' splitting bracket, dilute U_* Z_3 dephasing & D_*=13 radion, 592=472+120 SO(10) Higgs Hessian PSD & 36 Goldstones, Sakharov no-gos & Nelson-Barr theta_tree=0, Q_8<2T spinor x 3D CKR spin-statistics lock vs SWAP_3)
  'thm_fhc_cabibbo_diagonal_wall_and_offdiag_gst',
  'thm_fhc_koide_two_thirds_and_2pp_splitting',
  'thm_fhc_dilute_ustar_z3_dephasing_and_radion',
  'thm_fhc_so10_higgs_hessian_psd_certificate',
  'thm_fhc_sakharov_equilibrium_and_nb_theta',
  'thm_fhc_dynamical_spin_statistics_wp1_bridge',
  // Vibe.LorentzYMUnimodularCC (6 headline: random-foliation W(F_4) mean vs variance & Euclidean D_4 O(p^4) Wick isotropy, D_4 polymer/KP/Symanzik RG & Wilson string tension / OS-RP gap, unimodular 24-cell Plebanski & Kaloper-Padilla EWSB vacuum-energy decoupling)
  'thm_lyc_random_foliation_wf4_cancels_cp_mean',
  'thm_lyc_euclidean_os_wick_isotropic_dispersion',
  'thm_lyc_d4_polymer_cluster_and_rg_contraction',
  'thm_lyc_d4_string_tension_and_os_gap_positivity',
  'thm_lyc_unimodular_24cell_ewsb_cc_decoupling',
  'thm_lyc_kaloper_padilla_sequestering_identity',
  // Vibe.LorentzBoost (6 headline: 3+1D Lorentz boost group, D_4 vs Z^4 anisotropy, Cayley temporal dispersion, Yoshida 4th-order unitary closure, GRB astrophysical margin, discrete lattice boost obstruction)
  'thm_lb_lorentz_boost_group_and_dispersion_invariance',
  'thm_lb_d4_vs_z4_anisotropy_separation',
  'thm_lb_cayley_unitary_temporal_dispersion_bound',
  'thm_lb_yoshida_fourth_order_unitary_closure',
  'thm_lb_astrophysical_grb_lv_margin',
  'thm_lb_discrete_lattice_boost_obstruction',
  // Vibe.YMSymanzikMC (5 headline: D_4 triangular combinatorics & action norm, SU(2) quaternion & Cabibbo-Marinari over-relaxation, Creutz ratio cancellation, 2-loop universal scaling 51/121 & RG invariance, D_4 vs Z^4 propagator Symanzik isotropy)
  'thm_ymc_d4_triangular_combinatorics_and_action_norm',
  'thm_ymc_su2_quaternion_and_cabibbo_marinari_overrelax',
  'thm_ymc_creutz_ratio_perimeter_corner_cancellation',
  'thm_ymc_two_loop_asymptotic_scaling_and_rg_invariance',
  'thm_ymc_d4_vs_z4_propagator_symanzik_isotropy',
  // Vibe.LorentzPoincare (5 headline: Symanzik NNN O(k^4) cancellation, discrete Poincare algebra closure, relativistic clock time dilation & Doppler, 4D Poisson causal sprinkling SO+(3,1) isotropy, Tier C fixed-lattice boost no-go)
  'thm_lp_symanzik_nnn_isotropic_cancellation',
  'thm_lp_discrete_poincare_algebra_closure',
  'thm_lp_relativistic_clock_time_dilation_exact',
  'thm_lp_causal_poisson_sprinkling_isotropy',
  'thm_lp_tier_c_fixed_lattice_nogo_boundary',
  // Vibe.YMContinuumReduction (5 headline: D_4 reflection positivity, D_4 Symanzik tree-level SO(4) isotropy, Tomboulis-Peierls vortex mass-gap propagation, Wilson flow scale invariance & monotonicity, O(a^4) continuum extrapolation bound)
  'thm_ymr_d4_reflection_positivity',
  'thm_ymr_d4_symanzik_tree_rotational_cancellation',
  'thm_ymr_tomboulis_peierls_vortex_mass_gap_propagation',
  'thm_ymr_wilson_flow_monotonicity_and_scale',
  'thm_ymr_continuum_extrapolation_error_bound',
  // Vibe.SpectralAlgebraicity (6 headline: OP4 {3,4,3,4} RACG commutation, Cartier-Foata normal form, Rayleigh subgraph lift, Nagnibeda Schur upper cert, quadratic survivor exclusion, transcendence/algebraicity boundary)
  'thm_sp_gamma24_racg_commutation_structure',
  'thm_sp_tits_cartier_foata_normal_form_step',
  'thm_sp_variational_finite_subgraph_rayleigh_lift',
  'thm_sp_weighted_schur_nagnibeda_upper_certificate',
  'thm_sp_quadratic_survivor_exclusion_criterion',
  'thm_sp_tier_c_transcendence_and_algebraicity_boundary',
  // Vibe.CurvedHoneycombBridge (6 headline: curved honeycomb shells & O+(4,1) norm, flat D4 vs curved {3,4,3,4} divergence, hyperbolic boundary dominance, tree-MPS SVD truncation & W(F4) invariance, WP-1 unified GF(3) Gauss commutation, curved continuum QFT boundary)
  'thm_ch_curved_honeycomb_shells_and_o41_norm',
  'thm_ch_flat_d4_vs_curved_3434_key6_divergence',
  'thm_ch_hyperbolic_boundary_dominance_and_escape',
  'thm_ch_tree_mps_svd_truncation_and_wf4_invariance',
  'thm_ch_unified_gf3_gauss_commutation',
  'thm_ch_curved_continuum_qft_tier_c_honest_boundary',
  // Vibe.NonlinearGravityGR (6 headline: D4 Regge diffeo & curved scaling, Bahr-Dittrich Pachner RG contraction, 1-loop Ward mass protection, 1PN/GW/Buchdahl bounds, Hawking & Sen 106/45 entropy, Page unitarity & Tier-C boundary)
  'thm_gr_d4_regge_diffeo_and_curved_scaling',
  'thm_gr_bahr_dittrich_rg_contraction',
  'thm_gr_one_loop_ward_mass_protection',
  'thm_gr_page_unitarity_and_tier_c_boundary',
  // Vibe.DynSMGAndQCD (5 headline: Spin(7) SMG SU(2)_L gauge invariance & zero condensates, HMC symplectic reversibility & detailed balance, staggered Dirac positivity & CG uniqueness, GMOR & Luscher scaling, deuteron coupled-channel binding vs dineutron)
  'thm_sq_smg_su2_gauge_invariance_and_zero_condensate',
  'thm_sq_hmc_symplectic_reversibility_and_detailed_balance',
  'thm_sq_staggered_dirac_positivity_and_cg_uniqueness',
  'thm_sq_gmor_and_luscher_string_scaling',
  'thm_sq_deuteron_coupled_channel_binding_vs_dineutron',
  // Vibe.ModularFlavorHiggs (6 headline: Eisenstein modular fixed point, zero-mode overlap & MDL elimination, CW radion Mexican-hat stability, Nelson-Barr det & radiative EDM bound, Sakharov unitary negative controls, Tier-C boundary)
  'thm_mf_eisenstein_modular_fixed_point',
  'thm_mf_zero_mode_overlap_and_mdl_elimination',
  'thm_mf_cw_radion_mexican_hat_stability',
  'thm_mf_nelson_barr_det_and_radiative_edm_bound',
  'thm_mf_sakharov_unitary_negative_controls',
  'thm_mf_tier_c_honest_boundary',
  // Vibe.BellVacuumAtomic (4 headline: Eberhard & Garg-Mermin thresholds, local-unitary no-signaling, vacuum entanglement & area law, Quantum Darwinism redundancy)
  'thm_bv_eberhard_garg_mermin_thresholds',
  'thm_bv_no_signaling_local_unitaries',
  'thm_bv_vacuum_entanglement_and_area_law',
  'thm_bv_quantum_darwinism_redundancy',
  // Vibe.MultiscaleHierarchies (7 headline: dyadicRGTower error composition & exact RG block closure, Causal Emergence 2.0 scale apportioning & reversible-embedded witness, ChannelBlanket Markov blanket & open-sink autopoietic viability, singleGateHoist/projCompose non-associativity vs EscrowChannel & commuting closure, hyperbolic O(log N) binding vs Euclidean N^(1/d) horizon, 24-slot degree cap forcing polycentric federation, maximal architecture bounds & 7-tier witness)
  'thm_ms_rg_tower_error_composition',
  'thm_ms_causal_emergence_and_downward_compatibilism',
  'thm_ms_autopoietic_markov_blanket_open_sink',
  'thm_ms_encapsulated_hoisting_nonassoc_and_escrow',
  'thm_ms_hyperbolic_binding_vs_euclidean_horizon',
  'thm_ms_bandwidth_cap_forces_polycentric_federation',
  'thm_ms_maximal_architecture_bounds',
  // Vibe.BareUMultiBodySpin1 (6 headline: line-parity transverse obstruction, M_pair cross-line scattering defect, k=3/4 chiral cluster norm bounds, Feshbach resonance width positivity, minimal GF(3) link extension, Tier-C spin-1 & bound-state boundary)
  'thm_bu_line_parity_transverse_obstruction',
  'thm_bu_mpair_cross_line_scattering_defect',
  'thm_bu_k3_k4_chiral_cluster_norm_bounds',
  'thm_bu_feshbach_resonance_width_positivity',
  'thm_bu_dynamical_link_minimal_extension',
  'thm_bu_tier_c_spin1_and_bound_state_boundary',
  // Vibe.LorentzCurvedQFTUV (6 headline: coherent W(F4) foliation O(k^6) dispersion, Minkowski boost commutators, curved phi^4 cluster decay, curved QLM 4-point Ward identity, D4 induced stiffness regulator map, Tier-C Lorentz / curved QFT / UV boundary)
  'thm_lqu_coherent_wf4_foliation_dispersion_o6',
  'thm_lqu_minkowski_boost_commutator_closure',
  'thm_lqu_curved_phi4_cluster_correlation_decay',
  'thm_lqu_curved_qlm_four_point_ward_identity',
  'thm_lqu_d4_induced_stiffness_regulator_map',
  'thm_lqu_tier_c_lorentz_curved_qft_uv_boundary',
  // Vibe.NonlinearReggeEvaporation (5 headline: multi-level Schur RG semigroup, discrete Regge Bianchi & Einstein variation, 18/23 stabilizer-breaking witness, code-preserving symplectic Page curve, Tier-C quantum gravity & evaporation boundary)
  'thm_nre_multilevel_schur_rg_semigroup',
  'thm_nre_discrete_regge_bianchi_and_einstein',
  'thm_nre_stabilizer_breaking_18_of_23_witness',
  'thm_nre_code_preserving_symplectic_page_curve',
  'thm_nre_tier_c_quantum_gravity_evaporation_boundary',
  // Vibe.ExperientialUnityBoundary (8 headline: exact SSA quantum laminarity, Petz quantum Markov blanket bound, branch-resolved Darwinism washout, graded unity & split-brain bifurcation, hyperbolic boundary dominance vs horosphere/QEC escape, unitary commutant escape & T-beat drift, bare-U persistence dichotomy, observer independence & AxiomE boundary)
  'thm_eub_quantum_laminarity_from_ssa',
  'thm_eub_quantum_markov_blanket_petz_bound',
  'thm_eub_branch_resolved_unity_and_darwinism',
  'thm_eub_graded_unity_split_brain_and_nesting',
  'thm_eub_hyperbolic_boundary_dominance_and_escape',
  'thm_eub_unitary_commutant_escape_and_persistence',
  'thm_eub_bare_u_dynamical_dichotomy',
  'thm_eub_observer_independence_and_axiom_e_boundary',
  // Vibe.DynamicalQECAndGaugeClosure (8 headline: full 8-layer stabilizer classification, minimal W(F_4) symplectic code cycle, k>=3 finite-density bare-U obstruction, closed octahedron multi-plaquette GF(3) gauge calculus, 3-tier gauge dichotomy, unique primitive n=+-1 Kahler flux selection, coupled 4D Regge backreaction & quadrupole power, 41-item Master Closure Partition)
  'thm_dqg_full_8layer_stabilizer_classification',
  'thm_dqg_minimal_wf4_symplectic_code_cycle',
  'thm_dqg_k_ge_3_and_finite_density_bare_u_obstruction',
  'thm_dqg_multi_plaquette_gf3_gauge_calculus',
  'thm_dqg_three_tier_gauge_dichotomy',
  'thm_dqg_primitive_flux_vacuum_selection',
  'thm_dqg_coupled_4d_regge_matter_backreaction',
  // Vibe.DynamicalQuantumLinkQCA (6 headline: SU(2)_L x SU(2)_R rishon algebra, Q_8 non-Abelian Gauss covariance, live matter-to-gauge backreaction & parity lift, dynamical string-tension confinement bound, emergent Eberhard/Garg-Mermin Bell clearance, finite-dim Peter-Weyl Tier-C boundary)
  'thm_dql_su2_rishon_algebra_and_covariance',
  'thm_dql_nonabelian_q8_gauss_covariance',
  'thm_dql_matter_to_gauge_backreaction_and_parity_lift',
  'thm_dql_dynamical_flux_tube_confinement_bound',
  'thm_dql_emergent_confinement_eberhard_garg_mermin',
  'thm_dql_tier_c_continuum_ks_boundary',
  // Vibe.DynamicalGauge3D4DSU3 (6 headline: 3D cube Q_8 non-Abelian Bianchi & Gauss, 4D 5-cell K_5 spin-network dim 140, su(3) Gell-Mann algebra & C_2=4/3, SU(3) rishon & baryon singlet, native Z[omega] Delta(27) < SU(3) plaquettes, Tier-C continuum SU(3) boundary)
  'thm_g34_3d_cube_nonabelian_bianchi_and_gauss',
  'thm_g34_4d_five_cell_spin_network_dimension',
  'thm_g34_su3_gell_mann_algebra_and_casimir',
  'thm_g34_su3_rishon_link_and_baryon_singlet',
  'thm_g34_delta27_su3_eisenstein_plaquette_qca',
  'thm_g34_tier_c_continuum_su3_boundary',
  // Vibe.CurvedHoneycombDiracWalk (6 headline: Cl(4) & exact {3,4,3,4} Spin(4,1) Z[sqrt(2)] boost, curved Spin(4) edge-connection walk unitarity & covariance, curved C_4 spin holonomy defect & double-cover, H^4 Lichnerowicz scalar vs Dirac gap dichotomy, O(kappa^2) flat-limit Dirac convergence, Tier-C bare curvature-scale boundary)
  'thm_chd_clifford4_and_spin41_exact_zsqrt2_boost',
  'thm_chd_curved_spin_connection_walk_unitarity',
  'thm_chd_curved_c4_spin_holonomy_curvature',
  'thm_chd_lichnerowicz_dirac_vs_scalar_h4_dichotomy',
  'thm_chd_flat_limit_dirac_convergence_rate',
  'thm_chd_tier_c_bare_curvature_scale_boundary',
  // Vibe.DynamicalFermionGaugeBinding (6 headline: Jordan-Wigner CAR & covariant Gauss commutation, Sylvester strict dynamical meson binding, dynamical string-breaking threshold & avoided crossing, Q_8 < SU(2) meson & diquark baryon invariance, Segre matter-gauge entanglement vs static control, Tier-C bare-U contact vs continuum QCD boundary)
  'thm_dfb_fermion_car_and_covariant_gauss_commutation',
  'thm_dfb_dynamical_meson_strict_binding_sylvester',
  'thm_dfb_dynamical_string_breaking_threshold',
  'thm_dfb_su2_color_singlet_meson_and_diquark_baryon',
  'thm_dfb_matter_gauge_entanglement_vs_static_control',
  // Vibe.UnifiedLinkBeatAndBellTransport (6 headline: 12x12 covariant link beat & local Gauss, Sylvester branching-junction dynamical flux channeling, 9x9 unconditioned CHSH Garg-Mermin & Eberhard thresholds, non-Abelian Q_8/Delta(27) link upgrade, Z[zeta_9][1/6] cyclotomic link preservation, Tier-C 0-link vs continuum boundary)
  'thm_ulb_link_beat_unitarity_and_local_gauss',
  'thm_ulb_dynamical_flux_channeling_schur_bound',
  'thm_ulb_unconditioned_chsh_eberhard_garg_mermin',
  'thm_ulb_nonabelian_q8_delta27_link_upgrade',
  'thm_ulb_exact_cyclotomic_bigint_link_preservation',
  // Vibe.LoopLorentzProtectionAndHierarchy (6 headline: W(F_4) 1-loop kinetic isotropy, Collins O_h foliation LIV negative control, O^+(4,1; Z[sqrt(2)]) {4,3,4} horosphere zero intrinsic curvature, N-step Regge curvature suppression, Crab/Fermi-LAT/LHAASO astrophysical bounds, Tier-C all-loop & bare-bulk boundary)
  'thm_llp_wf4_one_loop_kinetic_isotropy',
  'thm_llp_collins_oh_foliation_liv_negative_control',
  'thm_llp_horosphere_zero_intrinsic_curvature',
  'thm_llp_regge_subdivision_curvature_suppression',
  // Vibe.AutonomousLocal4DQEC (6 headline: 32x32 measurement-free Stinespring QEC unitary, GF(3) 243-state ternary qutrit suppression, 2D/3D Toom NEC droplet shrinking vs majority traps, live-bath autonomous margin phase transition, 4D Peierls exponential lifetime scaling, Tier-C closed bare-U entropy-sink boundary)
  'thm_alq_measurement_free_stinespring_qec_unitary',
  'thm_alq_ternary_gf3_majority_qutrit_suppression',
  'thm_alq_toom_nec_droplet_shrinking_vs_majority_trap',
  'thm_alq_live_bath_autonomous_margin_phase_transition',
  'thm_alq_exponential_4d_peierls_lifetime_scaling',
  'thm_alq_tier_c_closed_bare_u_entropy_sink_boundary',
  // Vibe.CanonicalLinkRuleAndAutonomousBell (5 headline: multi-site canonical 1-hop link beat & light cone, color-neutral meson zero string energy, meson Sylvester binding & co-tunneling, receiver-free q_bg=0 entangled meson Bell violation, exact Z[zeta_9][1/6] cyclotomic reversal)
  'thm_cla_canonical_multi_site_link_beat_unitarity_and_lightcone',
  'thm_cla_color_neutral_meson_zero_string_energy',
  'thm_cla_meson_effective_dispersion_and_binding',
  'thm_cla_receiver_free_entangled_meson_bell_violation',
  'thm_cla_exact_cyclotomic_canonical_unitarity_and_reversal',
  // Vibe.DynamicalHorizonEntropySink (5 headline: global unitary purity & local entropy export, hyperbolic tree escape vs flat recurrence, unitary shift-bath refresh & margin survival, reflective flat-box recurrence collapse, hyperbolic dilution residual-heat bound)
  'thm_dhe_global_unitary_purity_and_local_entropy_export',
  'thm_dhe_hyperbolic_tree_escape_vs_flat_recurrence',
  'thm_dhe_unitary_shift_bath_refresh_and_margin_survival',
  'thm_dhe_reflective_flat_box_recurrence_collapse',
  'thm_dhe_hyperbolic_dilution_residual_heat_bound',
  // Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA (5 headline: 2D local weight-4 plaquette brickwork unitarity/Gauss/separated-link light cone, exact cyclotomic 2D reversal, dynamical spin-bearing bipartite visibility & dephasing threshold, 2D bound meson Sylvester gap & Fresnel collimation, open-plane 2D Bell violation vs diffraction obstruction)
  'thm_spl_local_2d_plaquette_brickwork_unitarity_gauss_and_link_lightcone',
  'thm_spl_exact_cyclotomic_2d_local_plaquette_reversal',
  'thm_spl_dynamical_bipartite_spin_visibility_and_dephasing_threshold',
  'thm_spl_2d_bound_meson_sylvester_gap_and_collimation_fresnel_bound',
  'thm_spl_open_plane_2d_bell_violation_and_diffraction_obstruction',
  // Vibe.FullTwoLoopQEDAndLorentzianWickProtection (5 headline: full 4-topology 2-loop fermion W(F_4) isotropy, unprojected 2-loop Ward cancellation identity, OS reflection positivity Sylvester & ghost obstruction, Kallen-Lehmann Lorentzian Wick dispersion positivity, hyperbolic epoch e-fold semigroup & bounds)
  'thm_ftq_full_twoloop_fermion_four_topology_wf4_isotropy',
  'thm_ftq_unprojected_twoloop_ward_cancellation_identity',
  'thm_ftq_os_reflection_positivity_sylvester_and_ghost_obstruction',
  'thm_ftq_kallen_lehmann_lorentzian_wick_dispersion_positivity',
  'thm_ftq_hyperbolic_epoch_efold_semigroup_and_bounds',
  // Vibe.Bulk3434AutonomousQECAndThermalHorizon (5 headline: {3,4,3,4} Coxeter shell growth & boundary skin dominance, qubit thermal-bath critical temperature threshold, qutrit GF(3) thermal-bath critical threshold, Landauer unitary entropy-export capacity bound, [[24,1,8]]_3 dock quartic error suppression)
  'thm_bht_3434_coxeter_shell_growth_and_boundary_skin_dominance',
  'thm_bht_qubit_thermal_bath_critical_temperature_threshold',
  'thm_bht_qutrit_gf3_thermal_bath_critical_threshold',
  'thm_bht_landauer_unitary_entropy_export_capacity_bound',
  'thm_bht_happy_24_1_8_dock_quartic_error_suppression',
  // Vibe.CosmologyRealDataAndBaryogenesis (6 headline: hyperbolic CMB log frequency & GLS bound, Past Hypothesis cusp horizon entropy arrow, unimodular CC & quintessence NEC bound, inelastic dark-matter recoil kinematic cutoff, Sakharov necessity & sphaleron conversion, cosmology empirical scope boundary)
  'thm_crb_hyperbolic_cmb_log_frequency_and_bound',
  'thm_crb_past_hypothesis_cusp_horizon_entropy_arrow',
  'thm_crb_unimodular_cc_and_quintessence_nec_bound',
  'thm_crb_inelastic_dark_matter_recoil_kinematic_cutoff',
  'thm_crb_sakharov_necessity_and_sphaleron_conversion',
  'thm_crb_cosmology_empirical_scope_boundary',
  // Vibe.ReversibleFluidicAndHoneycombPulseComputer (6 headline: Fredkin fluidic bijection & conservation, 3-water carry junction & 5-port full adder, 24-port D_4 pulse router involution & charge, Gray-code Hamiltonian reversibility, Landauer zero dissipation vs erasure bound, exact time reversal & coarse entropy return)
  'thm_rfp_fredkin_fluidic_bijection_and_conservation',
  'thm_rfp_three_water_carry_junction_conservation',
  'thm_rfp_d4_24port_pulse_router_involution_and_charge',
  'thm_rfp_gray_code_hamiltonian_reversibility',
  'thm_rfp_landauer_zero_dissipation_vs_erasure_bound',
  'thm_rfp_exact_time_reversal_and_coarse_entropy_return',
  // Vibe.Open3DGaugeQCAAndCollimatedBell (6 headline: 3D cube 6-face Bianchi & plaquette commutation, local Gauss & spatial light cone witness, 7-state 3D meson dispersion & binding, 3D Fresnel transverse spread & aperture bound, spin-entangled CHSH & Eberhard threshold, Z[zeta_9] 3D brickwork reversibility & isotropic dilution)
  'thm_g3d_cube_six_face_bianchi_and_plaquette_commutation',
  'thm_g3d_local_gauss_and_spatial_lightcone_witness',
  'thm_g3d_seven_state_meson_3d_dispersion_and_binding',
  'thm_g3d_fresnel_transverse_spread_and_aperture_bound',
  'thm_g3d_spin_entangled_chsh_and_eberhard_threshold',
  'thm_g3d_zeta9_3d_brickwork_reversibility_and_isotropic_dilution',
  // Vibe.D4YangMillsMassGapAnd24CellGauge (5 headline: native D_4 triangular MK-RG, 24-cell Balaban stability, 2T/2O/2I freezing hierarchy, GEVP & Cornell-Sommer, 24-cell weight-3 gauge QCA Bianchi/lightcone)
  'thm_dym_d4_triangular_mk_rg_positivity_and_scaling',
  'thm_dym_24cell_balaban_small_large_field_stability',
  'thm_dym_hurwitz_2t_2o_2i_su2_freezing_hierarchy',
  'thm_dym_gevp_variational_bound_and_cornell_sommer',
  'thm_dym_24cell_weight3_gauge_qca_bianchi_and_lightcone',
  // Vibe.ChiralGaugeSMGAndNonPertLorentz (5 headline: 3-4-5-0 & Spin(10) asymmetric chiral anomaly, Golterman-Shamir Ward & Luttinger zero, chiral DW gauge profile, non-perturbative W(F_4) isotropic self-energy, strong-coupling Schwinger-Dyson contraction)
  'thm_cgl_asymmetric_chiral_3450_and_spin10_anomaly_cancellation',
  'thm_cgl_golterman_shamir_ward_and_luttinger_zero_identity',
  'thm_cgl_chiral_dw_left_right_asymmetric_gauge_profile',
  'thm_cgl_nonpert_wf4_symmetry_forces_isotropic_self_energy',
  'thm_cgl_strong_coupling_schwinger_dyson_contraction_and_speed_bound',
  // Vibe.Toric4DMemoryAndDynamicalLinkBell (6 headline: 4D toric 2-form chain complex & commutation, 4D macroscopic energy barrier vs 2D constant barrier, 4D Peierls thermal threshold & exponential lifetime, dynamical-link meson Gauss commutation, dynamical flux-tube Eberhard/CHSH window, bare-U self-correction & macro-Bell Tier-C boundary)
  'thm_tmb_4d_toric_2form_chain_complex_and_stabilizer_commutation',
  'thm_tmb_4d_macroscopic_energy_barrier_vs_2d_constant_barrier',
  'thm_tmb_4d_peierls_thermal_threshold_and_exponential_lifetime',
  'thm_tmb_dynamical_link_gauge_invariant_meson_gauss_commutation',
  'thm_tmb_dynamical_flux_tube_eberhard_chsh_window',
  'thm_tmb_tier_c_bare_u_self_correction_and_macro_bell_scope',
  // Vibe.D4ReflectionPositivityAndQuantumLinkDTheory (5 headline: D_4 site-mirror RP & T_2 PSD, D_4 root-mirror RP & 4D chessboard, 4-dim SO(5) QLM continuous SU(2) gauge invariance, triangle QLM Gauss commutation, D-Theory exponential xi vs decaying hyperbolic warp)
  'thm_rqd_d4_site_mirror_reflection_positivity_and_t2_psd',
  'thm_rqd_d4_root_mirror_reflection_positivity_and_4d_chessboard',
  'thm_rqd_so5_quantum_link_exact_continuous_su2_gauge_invariance',
  'thm_rqd_qlm_plaquette_triangle_gauss_commutation',
  'thm_rqd_dtheory_dimensional_reduction_exponential_xi_and_hyperbolic_depth',
  // Vibe.SO5QuantumLinkSignAnd5DCoulomb (5 headline: non-stoquastic QLM cycle, square Gauss/parity, 5D O(5) FSS, 4D/5D U(1) Peierls, Q_8 Elitzur)
  'thm_sqc_nonstoquastic_cycle_obstruction',
  'thm_sqc_so5_square_plaquette_gauss_and_even_link_selection',
  'thm_sqc_fss_5d_o5_infrared_bound_and_mermin_wagner',
  'thm_sqc_u1_villain_4d_5d_coulomb_peierls_stiffness',
  'thm_sqc_elitzur_gauge_orbit_obstruction',
  // Vibe.WilsonFlowJacobianAndPolchinskiLSI (5 headline: SU(2) Liouville band, skew connection & Gronwall, pushforward Hessian witness, Polchinski Cole-Hopf & Riccati, g~1 stall)
  'thm_wfj_su2_liouville_trace_and_monotonicity_band',
  'thm_wfj_skew_connection_trace_and_gronwall_instability',
  'thm_wfj_pushforward_effective_action_and_hessian_obstruction',
  'thm_wfj_polchinski_hjb_cole_hopf_and_prekopa_leindler',
  'thm_wfj_polchinski_lsi_g1_stall_discriminant',
  // Vibe.OsterwalderSchraderContinuumMassGap (5 headline: OS-RP closed cone & V/N_K, semigroup descent & log-convexity, lattice-to-continuum gap inheritance, Cantor compactness, independence countermodels)
  'thm_osr_rp_closed_cone_and_hilbert_quotient',
  'thm_osr_transfer_semigroup_descent_and_log_convexity',
  'thm_osr_uniform_lattice_to_continuum_gap_inheritance',
  'thm_osr_bounded_schwinger_subsequential_compactness',
  'thm_osr_clay_hypothesis_independence_countermodels',
  // Vibe.BareSubstrateKinematicsAndIsotropy (5 headline: 12-line 5-design & M_6 anisotropy, bare-lineon 4m inertia & splitting, W(F_4) mixer isotropy, bound-pair quartic continuum limit, Q_static=8/3 & Darwin cancellation)
  'thm_bsk_twelve_line_5design_and_m6_anisotropy',
  'thm_bsk_lineon_4m_inertia_and_branch_splitting',
  'thm_bsk_wf4_mixer_restores_isotropic_dispersion',
  'thm_bsk_bound_pair_quartic_continuum_limit',
  'thm_bsk_static_pull_q_eight_thirds_and_darwin_cancellation',
  // Vibe.HyperbolicDenseGaugeAndDualPeterWeyl (5 headline: LPS S_5/S_13 Ramanujan contraction, Hurwitz 2T closed-subgroup obstruction, Peter-Weyl CG Gauss admissibility, tridiagonal character saturation, string-net Proca vs topological splitting)
  'thm_hdgp_lps_s5_s13_norm_and_ramanujan_strict_contraction',
  'thm_hdgp_hurwitz_2t_closed_subgroup_obstruction',
  'thm_hdgp_peter_weyl_clebsch_gordan_gauss_admissibility',
  'thm_hdgp_peter_weyl_tridiagonal_character_saturation_bound',
  'thm_hdgp_string_net_proca_mass_vs_topological_splitting',
  // Vibe.CyclotomicBoundStatesAndCompactonThreshold (5 headline)
  'thm_cbct_universal_symk_contact_identity',
  'thm_cbct_all_k_dispersion_quadratic',
  'thm_cbct_tetron_z_omega_1_7_certificate',
  'thm_cbct_free_f4_f12_subgroups_and_97pct_excision',
  'thm_cbct_sharp_compacton_threshold_and_breathers',
  // Vibe.HyperbolicTernaryQLDPCAndD4Isoperimetry (3 headline)
  'thm_hqdi_d4_simplicial_isoperimetric_2L',
  'thm_hqdi_hyperbolic_qldpc_gauss_bonnet_and_768',
  'thm_hqdi_b2_distance_bracket_and_peeling',
  // Vibe.HurwitzCompositionAlgebra (4 headline)
  'thm_hca_clifford_dim_dvd',
  'thm_hca_real_clifford_dim_pinch',
  'thm_hca_hurwitz_composition_algebra_dim',
  'thm_hca_hurwitz_witnesses_1_2_4_8',
  // Vibe.UniformSteinbergContoursAndCatalystFreeCA (5 headline)
  'thm_uscf_uniform_3symbol_steinberg_collapse',
  'uscf_run2IPDA_eq_iterD0L',
  'thm_uscf_maslov_2ipda_and_dual_graph_law',
  'thm_uscf_catalyst_free_wf4_and_min_alphabet',
  'thm_uscf_forward_order_geodesic_and_wires',
  // Vibe.HyperbolicGreedyRoutingAndLocalWF4Coin (3 headline)
  'thm_hgrc_greedy_wall_pairing_and_horosphere_isometry',
  'thm_hgrc_local_wf4_coin_3x3_reduction_and_isotropy',
  'thm_hgrc_collins_perez_rapidity_divergence',
  // Vibe.RACGCartierFoataBijectionAndCensus (5 headline)
  'thm_rcfb_rat_reciprocal_schur_bound',
  'rcfb_cfLeftActRaw_valid',
  'thm_rcfb_racg24_equiv_valid_cf',
  'thm_rcfb_s1_diamond_h1_vanishes',
  'thm_rcfb_5334_gamma120_and_depth1_bound',
  // Vibe.SpectralDepth4Bracket (4 headline)
  'sd4_rat_reciprocal_schur_bound',
  'thm_sd4_depth4_automaton_and_reciprocity',
  'thm_sd4_depth4_nagnibeda_upper_and_subgraph_bound',
  'thm_sd4_combined_spectral_bracket',
  // Vibe.D4BalabanCoercivityAndIntegratedArmGap (4 headline)
  'thm_dbig_d4_spanning_tree_conservation',
  'thm_dbig_integrated_arm_b9_contraction_schema',
  'thm_dbig_d4_balaban_optical_gap_12_and_voronoi_coercivity',
  // Vibe.DistributedAssociativeMemory3434 (8 headline)
  'localReduce_add_exact',
  'localReduce_or_exact',
  'blelloch_2R_exact',
  'thm_dam_pipelined_steinberg_asc_2R_plus_w',
  'thm_dam_cheeger_wall_bisection_separation',
  'thm_dam_hyperbolic_memory_packing_and_lyapunov',
  'thm_dam_ternary_vsa_coherence_and_golay_cam',
  'thm_dam_bijective_landauer_recall_sink',
  // Vibe.MultiscaleHyperbolicSimulation (6 headline)
  'mhs_ballVolume_exact',
  'thm_mhs_sparse_cf_causal_cone_exact',
  'thm_mhs_wf4_dag_memo_soundness',
  'thm_mhs_d4_voronoi_rg_16_pow_k',
  'thm_mhs_steinberg_impedance_passivity',
  'thm_mhs_shannon_kolmogorov_nogo',
  // Vibe.HyperbolicMorphismsAndDistortion (4 headline)
  'thm_hmd_racg_retraction_homomorphisms',
  'thm_hmd_functorial_ca_factor_criterion',
  'thm_hmd_4d_honeycomb_incommensurability_atlas',
  'thm_hmd_euclidean_embedding_distortion_and_wirelength',
  // Vibe.DiscreteToContinuousHomomorphism (5 headline)
  'thm_dch_d4_kempf_shannon_2x_sampling',
  'thm_dch_exact_continuous_pde_representations',
  'thm_dch_d4q24_isotropic_navier_stokes',
  'thm_dch_palindromic_bch_and_cochain_tower',
  'thm_dch_nyquist_bandwidth_doubling_nogo',
  // Vibe.BulkToHorosphereProjection (4 headline)
  'thm_bhp_parabolic_horosphere_z3_and_cusp_fix',
  'thm_bhp_dtn_schur_complement_psd_and_harmonic_min',
  'thm_bhp_wb3_cubic_anisotropy_vs_wf4_isotropy',
  'thm_bhp_ads4_cft3_scaling_and_tier_c_boundary',
  // Vibe.DynamicalGaugeFermionScattering3D (4 headline)
  'thm_dgfs_q8_nonabelian_gauss_commutation_and_bare_violation',
  'thm_dgfs_color_singlet_meson_and_two_meson_invariance',
  'thm_dgfs_string_breaking_avoided_crossing_and_saturation',
  'thm_dgfs_glueball_meson_decay_and_tier_c_boundary',
  // Vibe.ChiralGaugeSMG4D (4 headline)
  'thm_cgsmg_anomaly_free_vs_anomalous_gauss_selection',
  'thm_cgsmg_coupled_gauge_smg_zero_condensate',
  'thm_cgsmg_luttinger_zero_and_mirror_wall_decoupling',
  'thm_cgsmg_tier_c_continuum_chiral_gauge_boundary',
  // Vibe.BornMeasureUniqueness3434 (4 headline)
  'thm_bmu_fine_graining_forces_q_eq_two',
  'thm_bmu_envariance_monotonicity_uniquely_born',
  'thm_bmu_vibe_coin_split_and_chernoff_concentration',
  'thm_bmu_zero_axiom_impossibility_and_bridge_floor',
  // Vibe.InducedCouplingAndDiscreteFlavor3434 (4 headline)
  'thm_icdf_d4_induced_gauge_dynkin_and_rg_exact',
  'thm_icdf_geodesic_epsilon_and_georgi_jarlskog_ratios',
  'thm_icdf_koide_tm1_and_gst_parameter_free_invariants',
  'thm_icdf_discrete_parameter_counting_and_irreducible_moduli',
  // Vibe.MorseFibrationAndSubgroupDistillation3434 (4 headline)
  'thm_mfsd_gamma24_three_coloring_and_subgroup_atlas',
  'thm_mfsd_sheet_partition_and_cover_bounds',
  'thm_mfsd_bestvina_brady_morse_link_topology',
  'thm_mfsd_retraction_functor_and_distillation_loss',
  // Vibe.SixUniverseKaluzaKleinAblation (4 headline)
  'thm_suka_d3_octahedral_fail_so3_isotropy_vs_d4_exact',
  'thm_suka_kk_channel_folding_unitarity_and_z3_fiber',
  'thm_suka_six_universe_curvature_gap_and_sink_separation',
  'thm_suka_concentric_shell_dispersion_and_mass_gap',
  // Vibe.BoundarylessHyperbolic4Manifolds3434 (4 headline)
  'thm_bh4m_color_quotient_local_3434_isomorphism',
  'thm_bh4m_gauss_bonnet_euler_and_dual_chain_nilpotency',
  'thm_bh4m_wall_free_unitarity_and_finite_cover_boundary',
  // Vibe.SpectralSurvivorKillAndExactB2Distance (7 headline)
  'sskd_collatz_wielandt_rayleigh_lower',
  'sskd_outward_rounded_rayleigh_tail_drop',
  'sskd_cubic_strict_mono_real',
  'sskd_inactive_bulk23_c1_ge_2',
  'thm_sskd_depth5_or_refined_rayleigh_lower_bound',
  'thm_sskd_cubic_survivor_elimination_certificate',
  'thm_sskd_b2_wf4_orbit_distance_collapse',
  // Vibe.CompactonArcClosureAndFiniteDensityBareU (4 headline)
  'thm_cacf_near_unity_ping_pong_excision',
  'thm_cacf_compacton_residual_arc_bound',
  'thm_cacf_arbitrary_finite_density_line_parity_rigidity',
  'thm_cacf_channel_mixing_parity_breaking_separation',
  // Vibe.FreeWillArchitectures3434 (4 headline)
  'thm_fwa_iso_action_local_unitary_choice_invariants',
  'thm_fwa_pre_decoherence_coherent_valence_steering',
  'thm_fwa_gisin_polchinski_signaling_and_martingale_repair',
  'thm_fwa_two_boundary_authorship_and_paradox_boundary',
  // Vibe.MultiAxisCompactonClosure (3 headline)
  'thm_macc_finite_support_100pct_s1_exclusion',
  'thm_macc_bare_u_l2_parabolic_and_band_no_eigenstate',
  'thm_macc_triality_plaquette_and_u2_szegedy_gap',
  // Vibe.BareUStabilizationAndSyndromeProtection3434 (3 headline)
  'thm_busp_bare_u_commutant_obstruction_and_no_self_reset',
  'thm_busp_unassisted_bare_u_dynamical_code_and_syndrome_separation',
  'thm_busp_bare_u_plus_open_sink_autonomous_recovery_closure',
  // Vibe.HyperbolicQLDPCDistanceScaling3434 (3 headline)
  'thm_hqds_cusp_torus_upper_ceiling_and_unexpanded_bottleneck',
  'thm_hqds_congruence_systolic_distance_growth_and_guth_lubotzky_bridge',
  'thm_hqds_exact_tower_distance_and_k_d_squared_scaling_certificates',
  // Vibe.CorrelatedNoiseThreshold3434 (3 headline)
  'thm_cnt_local_correlated_fault_threshold_and_exponential_suppression',
  'thm_cnt_markovian_temporal_correlation_effective_rate',
  'thm_cnt_long_range_nonlocal_correlation_breakdown_control',
  // Vibe.VirtualS1FibrationAndQuantumPushforward3434 (3 headline)
  'thm_vfqp_virtual_s1_fibration_cover_untwists_q8_parities',
  'thm_vfqp_growing_injectivity_radius_and_girth_separation',
  'thm_vfqp_non_markovian_quantum_pushforward_kraus_and_blp',
  // Vibe.CyclotomicBornSubgroupAndEinselection3434 (3 headline)
  'thm_cbe_cyclotomic_m3_equivariance_excludes_non_born_power_laws',
  'thm_cbe_frame_function_orthogonality_uniqueness_r3',
  'thm_cbe_many_dock_decoherence_einselection_and_product_concentration',
  // Vibe.MagneticChernHallAndHuskLandau3434 (3 headline)
  'thm_mchl_fhs_plaquette_gauge_invariance_and_chern_quantization',
  'thm_mchl_diophantine_tknn_hofstadter_gap_labeling',
  'thm_mchl_dynamical_ampere_flux_and_landau_degeneracy',
  // Vibe.PlanckLengthMeshRatio (6 headline)
  'thm_plm_d4_hyperplane_cut_counts_and_wf4_duality',
  'thm_plm_bekenstein_ratio_uniqueness_and_monotonicity',
  'thm_plm_route_unification_and_spacing_invariance',
  'thm_plm_hyperbolic_hop_and_d4_shell_identities',
  'thm_plm_coxeter_3434_exact_hop_and_inradius',
  'thm_plm_dvali_coarse_graining_and_regge_tightening',
  // Vibe.ChiralWalkAndCurvedHorizon (5 headline)
  'thm_cw_2t_spinor_sign_and_odd_3k_obstruction',
  'thm_cw_d4_chiral_isotropy_and_gw_unitary_circle',
  'thm_cw_covariant_link_gauss_commutation',
  'thm_cw_hyperbolic_branching_site_vs_port_entanglement_bound',
  'thm_cw_hyperbolic_page_deficit_exponential_suppression',
  // Vibe.HyperbolicSystoleAndSubstrates (4 headline)
  'thm_hss_so5_order_cusp_count_and_alpha_one_fifth',
  'thm_hss_cusped_ceiling_vs_compact_polynom_scaling_bridge',
  'thm_hss_d4_spherical_5design_vs_z4_and_dd_uniqueness',
  'thm_hss_e8_spherical_7design_and_600cell_isotropy_benchmarks',
  // Vibe.PhysicsWallsAndIdentifiability (3 headline)
  'thm_pw_nuisance_projector_idempotent_and_orthogonal',
  'thm_pw_balanced_2x2_valence_arousal_orthogonality',
  'thm_pw_nonamenable_twosided_dispersion_and_no_recurrence',
  // Vibe.ObserverPatchReggeEquilibrium (2 headline)
  'thm_op_d4_triangle_counts_and_spatial_regge_deficit',
  'thm_op_commring_partial_trace_commutativity',
  // Vibe.CanonicalUnifiedQCA (4 headline)
  'thm_cuq_bare_u_arbitrary_k_parity_and_mpair_transverse_obstruction',
  'thm_cuq_bare_u_distinct_role_doublon_1d_trapping_and_unitarity',
  'thm_cuq_unified_ustar_unitarity_and_nonabelian_gauss_commutation',
  'thm_cuq_bell_chsh_and_eberhard_threshold_dichotomy',
  // Vibe.SpectralHomologyAndBoundStates (5 headline)
  'thm_shb_collatz_wielandt_two_sided_and_shell_transfer',
  'thm_shb_sharper_cf1_and_depth4_spectral_bracket',
  'thm_shb_coxeter_mod5_orthogonality_and_orders',
  'thm_shb_wgamma24_surjects_o1_5_f5',
  'thm_shb_f3_chain_complex_pushforward_and_cusp_obstruction',
  // Vibe.WalkInducedGravityAndHorizonEntropy (5 headline)
  'thm_wig_chordal_vs_quasienergy_operator_and_taylor_bracket',
  'thm_wig_cotangent_derivative_ordering_and_floquet_positivity',
  'thm_wig_ternary_filling_entropy_ceiling_and_page_saturation',
  'thm_wig_three_handle_planck_ratio_reconciliation',
  'thm_wig_3434_warp_hierarchy_and_foata_slope_separation',
  // Vibe.TensorJacobsonAndHyperbolicBath (5 headline)
  'thm_tjh_ten_frame_tensor_reconstruction',
  'thm_tjh_linearized_bianchi_and_conservation',
  'thm_tjh_microscopic_modular_first_law_and_relative_entropy',
  'thm_tjh_24cell_regge_hessian_inertia_and_indefinite_schur',
  'thm_tjh_finite_port_ten_frame_einstein_bridge',
  // Vibe.CrossSectorLocksAndQCAFoundations (2 headline)
  'thm_csl_qca_microcausality_born_dichotomy',
  'thm_csl_cyclotomic_real_subfield_algebra',
  // Vibe.D4MultiLinkDobrushinAndBalabanPeierls (6 headline)
  'thm_dmbp_d4_time_reflection_involution_and_parity',
  'thm_dmbp_4d_schwinger_os_rp_and_gapless_countermodel',
  'thm_dmbp_24cell_axial_gauge_73_links_and_coercivity',
  'thm_dmbp_multistep_balaban_coercivity_and_peierls_polymer',
  'thm_dmbp_zero_truncation_multilink_dobrushin_contraction',
  'thm_dmbp_crossover_window_and_continuum_gap_obstruction',
  // Vibe.LiveNonAbelianChiralSlabSMG (5 headline)
  'thm_lncs_chiral_projector_algebra_and_block_split',
  'thm_lncs_q8_and_2t_asymmetric_chiral_covariance',
  'thm_lncs_spin10_16_anomaly_cancellation_vs_15_obstruction',
  'thm_lncs_spin7_cayley_14term_mirror_gap_and_zero_condensate',
  'thm_lncs_golterman_shamir_luttinger_zero_vs_physical_pole',
  // Vibe.AsymmetricLorentzianEPRLAndBackreactingLTB (1 headline)
  'thm_aleb_three_horizon_admissibility_and_hyperbolic_bath_bridge',
  // Vibe.UnquenchedD4LorentzAnd4DToricThermalMemory (4 headline)
  'thm_udlt_oh_foliation_kcp_splitting_and_cancellation_criterion',
  'thm_udlt_d4_vs_z4_isotropy_separation_at_all_momenta',
  'thm_udlt_gf3_oriented_simplicial_boundary_and_d4_homology',
  'thm_udlt_unquenched_dse_convolution_wf4_preservation',
  // Vibe.CurvedOverlapAndSU3UnifiedQCA (5 headline)
  'thm_cosu_delta27_nonabelian_presentation_and_su3_embedding',
  'thm_cosu_product_group_delta27_x_2t_order_and_spinor_sign',
  'thm_cosu_unified_ustar32_unitarity_and_simultaneous_gauss_commutation',
  'thm_cosu_three_quark_baryon_and_meson_singlet_invariance',
  'thm_cosu_pauli_villars_uv_doubler_sign_cancellation',
  // Vibe.DehnFillingSystoleAndSU3Margin (4 headline)
  'thm_dfsm_f3_dehn_filling_closure_and_cusp_killing',
  'thm_dfsm_zero_truncation_su3_b17_dobrushin_monotonicity_and_gap',
  'thm_dfsm_hopfield_snr_crosstalk_bound_on_hyperbolic_graphs',
  'thm_dfsm_area_vs_volume_entanglement_scaling_separation',
  // Vibe.HyperbolicInteractionNetsAndPebbling (5 headline)
  'thm_hinp_lafont_combinator_table_and_symmetry',
  'thm_hinp_strong_confluence_diamond',
  'thm_hinp_cusp_exponential_headroom_and_era_sink',
  'thm_hinp_euclidean_dilation_lower_bound',
  'thm_hinp_cheeger_boundary_floor',
  // Vibe.D4LatticeQuantizationAndHyperbolicRouting (5 headline)
  'thm_dlqr_d4_sublattice_closure_and_kissing_count',
  'thm_dlqr_conway_sloane_d4_nearest_point_optimality',
  'thm_dlqr_conway_sloane_e8_nearest_point_optimality',
  'thm_dlqr_hyperbolic_vs_euclidean_diameter_separation',
  'thm_dlqr_greedy_descent_termination_and_loop_freedom',
  // Vibe.HolographicMERAAndBetheSystolicD4 (5 headline)
  'thm_hmbs_mera_isometry_composition_and_log_depth',
  'thm_hmbs_erasure_distance_threshold_sharp',
  'thm_hmbs_bethe_girth_zero_self_feedback_and_triality_frame_free',
  'thm_hmbs_tropical_min_plus_semiring_and_wavefront',
  'thm_hmbs_d4_vs_z4_systolic_reuse_and_diagonal_hops',
  // Vibe.HyperbolicSingleShotQutritQLDPC (4 headline)
  'thm_hsqq_css_gf3_orthogonality_and_dimension_formula',
  'thm_hsqq_gf3_metacheck_syndrome_conservation_and_noise_isolation',
  'thm_hsqq_single_shot_residual_soundness_criterion',
  'thm_hsqq_gf3_symplectic_and_3round_floquet_plaquette_identity',
  // Vibe.CyclotomicQutritUniversalGatesAndSurgery (6 headline)
  'thm_cqus_weyl_heisenberg_and_clifford_algebra',
  'thm_cqus_t3_order9_and_cube_pauli',
  'thm_cqus_t3_third_level_clifford_separation',
  'thm_cqus_qutrit_magic_distillation_suppression_and_gamma',
  'thm_cqus_wf4_fold_transversal_cliffords',
  'thm_cqus_addressable_lattice_surgery_spectator_invariance',
  // Vibe.HyperbolicQuantumAlgorithmsAndQutritQCD (1 headline)
  'thm_hqaq_gf3_cz3_cluster_stabilizer_commutativity_and_surface',
  // Vibe.CompactHyperbolic4DQLDPC (4 headline)
  'thm_ch4q_gf3_five_term_chain_complex_css_and_dual_metachecks',
  'thm_ch4q_closed_4manifold_euler_poincare_and_hyperbolic_rate_floor',
  'thm_ch4q_unramified_cover_bounded_check_weight_invariance_vs_cusp_growth',
  'thm_ch4q_exact_zphi_600cell_reflection_and_pentagon_5cycle_closure',
  // Vibe.CircuitLevelQutritSingleShotAndFloquet (4 headline)
  'thm_clqs_gf3_sum3_cz3_symplectic_and_hook_weight_bound',
  'thm_clqs_dual_sector_metacheck_hook_isolation_and_charge_conservation',
  'thm_clqs_sp_f3_monodromy_closure_order_divisibility_and_floquet_hook',
  'thm_clqs_binary_qutrit_encoding_subspace_and_quadratic_compensation',
  // Vibe.LatticeQuantizationAndHyperbolicCrypto (4 headline)
  'thm_lqhc_port_map_interaction_net_confluence',
  'thm_lqhc_walsh_hadamard_norm_and_mse_preservation',
  'thm_lqhc_cyclotomic_z9_ring_and_e8_margin',
  'thm_lqhc_cayley_hash_homomorphism_and_invariance',
  // Vibe.CertifiedB17YangMillsAndWittenSchrodinger (6 headline)
  'thm_b17ws_witten_schrodinger_hasderiv_ground_state_transform',
  'thm_b17ws_holley_stroock_spectral_gap_stability',
  'thm_b17ws_witten_schrodinger_quadratic_form_and_linear_failure',
  'thm_b17ws_coupled_b17_geometry_and_schur_contraction',
  'thm_b17ws_zero_truncation_dobrushin_mass_gap_and_mk_separation',
  'thm_b17ws_crossover_window_honesty_and_u1_countermodel',
  // Vibe.CurvedOverlapGravityAndDelta3EPRL (4 headline)
  'thm_cogd_sakharov_visser_induced_gravity_sign_and_species_dominance',
  'thm_cogd_ghost_free_pv_mass_ordering_and_curved_lichnerowicz_sign_invariance',
  'thm_cogd_delta3_combinatorial_incidence_and_bulk_hinge_deficit',
  'thm_cogd_coupled_bulk_sum_non_factorizability_and_flatness_peak',
  // Vibe.FoliationFreeQCAAndRealDataFrontiers (4 headline)
  'thm_ffrd_wf4_axis_and_triality_cancellation',
  'thm_ffrd_two_flavor_boltzmann_matrix_and_sakharov',
  'thm_ffrd_kept_self_c_odd_cycle_mean_persistence',
  'thm_ffrd_bipolar_seeg_vs_opposing_sulcus_cancellation',
  // Vibe.TernaryQSVTAndHyperbolicQuantumAlgos (4 headline)
  'thm_tqsv_block_encoding_chebyshev_contraction_and_parity',
  'thm_tqsv_exact_qft3_ninth_unitarity_and_period_orthogonality',
  'thm_tqsv_nonabelian_hsp_delta27_and_2t_irrep_conjugacy',
  'thm_tqsv_ternary_bucket_brigade_qram_active_and_infidelity_bound',
  // Vibe.QuantumAndLatticeCryptography3434 (5 headline)
  'thm_qlcr_pg13_four_mub_exact_orthogonality_and_unbiasedness',
  'thm_qlcr_ubqc_exact_blindness_and_cz3_commutation',
  'thm_qlcr_bulk24_four_mub_lagrangians_and_cloning_bound',
  'thm_qlcr_phi9_ntt_splitting_and_bgv_homomorphic_correctness',
  'thm_qlcr_fiat_shamir_aborts_completeness_zk_and_soundness',
  // Vibe.MacroGRKerrAndCosmologyFrontiers (4 headline)
  'thm_mgkc_kerr_horizon_surface_gravity_and_echo_amplification',
  'thm_mgkc_hellings_downs_overlap_and_controls',
  'thm_mgkc_eds_linear_growth_ode_basis',
  'thm_mgkc_yukawa_ppn_screening_and_maldacena_consistency',
  // Vibe.HyperOptimizedTernaryQuantumAlgorithms (4 headline)
  'thm_hotq_native_max3cut_hamiltonian_and_zero_leakage',
  'thm_hotq_d4_five_design_quartic_isotropy_and_pde_volume_dominance',
  'thm_hotq_exact_ccz3_seven_t3_and_relative_four_t3_identities',
  'thm_hotq_qutrit_two_design_shadow_channel_and_variance_bound',
  // Vibe.HyperbolicDataStructuresAndModelRanking (4 headline)
  'thm_hdsm_cartier_foata_tree_stretch_and_lca',
  'thm_hdsm_heap_min_invariant_and_merge',
  'thm_hdsm_bitonic_comparator_and_half_cleaner',
  'thm_hdsm_asymptotic_model_hierarchy_separation',
  // Vibe.RelativisticScatteringAndPositivity (4 headline)
  'thm_rsp_optical_theorem_and_partial_wave_unitarity',
  'thm_rsp_lsz_amputation_and_field_redefinition_invariance',
  'thm_rsp_crossing_symmetry_and_eft_positivity_bound',
  'thm_rsp_bloch_nordsieck_ir_cancellation_and_weinberg_soft_theorem',
  // Vibe.NonAbelianBRSTAndSlavnovTaylor (4 headline)
  'thm_brst_exterior_grassmann_algebra_and_nilpotency',
  'thm_brst_nonabelian_nilpotency_and_effective_lagrangian',
  'thm_brst_kugo_ojima_quartet_cohomology_and_wz_consistency',
  'thm_brst_slavnov_taylor_and_goldstone_equivalence',
  // Vibe.BoundStatesOPEAndTraceAnomaly (4 headline)
  'thm_bota_wick_cutkosky_bse_and_gmor_pion_identity',
  'thm_bota_callan_symanzik_wilson_fisher_and_c_theorem',
  'thm_bota_trace_anomaly_and_proton_mass_decomposition',
  'thm_bota_thooft_anomaly_matching_and_fujikawa_jacobian',
  // Vibe.AlgebraicQFTModularAndWigner (5 headline)
  'thm_aqft_haag_kastler_net_and_gns_construction',
  'thm_aqft_tomita_takesaki_kms_and_type_boundary',
  'thm_aqft_wigner_little_groups_and_spin_statistics',
  'thm_aqft_schwinger_keldysh_and_gross_pitaevskii',
  'thm_aqft_gelfand_triple_and_asymptotic_completeness',
  // Vibe.GeneralizedSymmetriesAndDoubleCopy (5 headline)
  'thm_gsdc_one_form_z3_center_thooft_braiding_and_mixed_anomaly',
  'thm_gsdc_hopf_algebra_and_noninvertible_z3_fusion',
  'thm_gsdc_spinor_helicity_bcj_klt_double_copy_and_twistors',
  'thm_gsdc_maxwell_sl2z_duality_and_bms_algebra',
  'thm_gsdc_kauffman_bracket_skyrmion_winding_and_large_n',
  // Vibe.QuenchedLorentzAndMicroscopicSelf3434 (5 headline)
  'thm_qlms_palindromic_trotter_odd_cancellation_and_commutator_wall',
  'thm_qlms_quenched_weight_imbalance_and_crab_threshold',
  'thm_qlms_hyperbolic_shell_export_vs_closed_bath_saturation',
  'thm_qlms_microscopic_f3_codd_conjugation_and_cycle_persistence',
  'thm_qlms_discrete_subgroup_freezing_gap_bound',
  // Vibe.CompactHyperbolicCircuitQLDPC (5 headline)
  'thm_chcq_gf3_five_term_metacheck_repair_invariance_and_residual_kernel',
  'thm_chcq_davis_degree_m_euler_rate_floor_and_ra_rate_floor',
  'thm_chcq_edge_disjoint_sum3_hook_weight_ceiling_and_layer_bound',
  'thm_chcq_semidirect_nonabelian_group_laws_and_commutator',
  'thm_chcq_gf3_osd_exact_syndrome_and_coset_invariance',
  // Vibe.FormalNPointD4OSAndPureIntervalSU3 (5 headline)
  'thm_npos_d4_site_mirror_zero_straddling_triangles',
  'thm_npos_finite_volume_wilson_gibbs_npoint_os_positivity',
  'thm_npos_npoint_os_gram_matrix_psd_and_hilbert_bridge',
  'thm_npos_straddling_plaquette_rp_violation_countermodel',
  'thm_npos_pure_interval_su3_b17_cholesky_and_dobrushin_certificate',
  // Vibe.E8QuantizationAndPhi729Security (5 headline)
  'thm_eqps_e8_coset_even_norm_and_shell_bit_budgets',
  'thm_eqps_e8_unimodular_basis_bijection',
  'thm_eqps_phi729_cyclotomic_degree_and_ntt_splitting',
  'thm_eqps_gsa_volume_conservation_and_usvp_monotonicity',
  'thm_eqps_walsh_hadamard_h8_h64_orthogonality_and_kurtosis_collapse',
  // Vibe.NonAmenableThermodynamics3434 (5 headline)
  'thm_nat_non_amenable_boundary_volume_floor_vs_euclidean',
  'thm_nat_double_phase_transition_bethe_uniqueness_vs_free',
  'thm_nat_kms_fdt_ratio_positivity_and_keeping_budget',
  'thm_nat_horosphere_column_sum_conservation_and_leakage',
  'thm_nat_goldilocks_keeping_window_and_cusp_sink',
  // Vibe.ModularLocalityAndMultiHingeEPRL (5 headline)
  'thm_mlme_peschel_gaussian_zero_higher_body_weight',
  'thm_mlme_bisognano_wichmann_ramp_and_first_law',
  'thm_mlme_stabilizer_flat_spectrum_and_erasure_wedge',
  'thm_mlme_sl2c_cartan_dof_and_su2_closure_stationarity',
  'thm_mlme_two_hinge_delta4_combinatorics_and_interference',
  // Vibe.SpectralRadiusDeepCollapse3434 (5 headline)
  'thm_srdc_schur_and_geometric_window_framework',
  'thm_srdc_tightened_spectral_bracket_and_gap',
  'thm_srdc_real_root_elimination_deg2_to_deg4',
  'thm_srdc_real_root_elimination_deg5_and_deg6',
  'thm_srdc_honest_spectral_closure_summary',
  // Vibe.HyperbolicBoundStatesAndSpin1Obstruction (5 headline)
  'thm_hbs_birman_schwinger_contraction_and_no_bound_pole',
  'thm_hbs_mpair_11d_transverse_kernel_and_unitarity',
  'thm_hbs_finite_density_bare_u_line_parity_superselection',
  'thm_hbs_mpair_occupancy_freeze_and_distinct_role_trapping',
  'thm_hbs_link_corner_turn_breaks_parity_positive_control',
  // Vibe.ChiralGaugeGoltermanShamirSMG (5 headline)
  'thm_cggs_3450_anomaly_and_smg_charge_balance',
  'thm_cggs_luttinger_zero_and_self_energy_pole',
  'thm_cggs_spin10_16_neutrality_vs_15_and_1200_obstructions',
  'thm_cggs_golterman_shamir_composite_spectral_positivity',
  'thm_cggs_unbalanced_single_operator_null_space_obstruction',
  // Vibe.DarkMatterUVClosureAndWarpCC (5 headline)
  'thm_dmwc_inelastic_recoil_kinematic_cutoff',
  'thm_dmwc_pseudo_dirac_diagonalization_and_zero_z_current',
  'thm_dmwc_warp_shell_hierarchy_and_cc_mismatch',
  'thm_dmwc_z18_alp_misalignment_and_birefringence_lock',
  'thm_dmwc_simp_cannibal_and_unimodular_tuning_dichotomy',
  // Vibe.ExactSU3SynthesisAndQLDPCSurgery (5 headline)
  'thm_essq_chi_norm_and_ramification_identity',
  'thm_essq_lde_invariance_and_step_reduction',
  'thm_essq_householder_reflection_and_rz_identity',
  'thm_essq_ckbb_homological_bridge_surgery_gf3',
  'thm_essq_noncss_bridge_and_dimension_reduction',
  // Vibe.ArchivalEmpiricalGWAndNeuralAudits (4 headline)
  'thm_aegn_kerr_echo_delay_spin_monotonicity_and_comb_harmonics',
  'thm_aegn_matched_filter_cauchy_schwarz_and_reflectivity_scaling',
  'thm_aegn_callosotomy_unity_partition_and_regime_separation',
  'thm_aegn_neyman_pearson_sample_size_ratio_and_seeg_advantage',
  // Vibe.CompactHyperbolicDistanceAndThresholds (5 headline)
  'thm_chdt_odd_order_metabelian_group_laws_and_involution_free',
  'thm_chdt_heisenberg_involution_free_vs_dihedral_involution_collapse',
  'thm_chdt_covering_systole_fiber_bound_and_gf3_pushforward',
  'thm_chdt_finite_size_crossing_interpolant_and_wilson_ci_bounds',
  'thm_chdt_ldpc_metacheck_constraint_ratio_separation',
  // Vibe.HigherBlockD4YangMillsAndBalabanRG (5 headline)
  'thm_hbdym_b25_and_s13_d4_combinatorics_and_amplification',
  'thm_hbdym_pure_interval_higher_block_su2_su3_certificates',
  'thm_hbdym_twostep_balaban_schur_coercivity_preservation',
  'thm_hbdym_twostep_d4_covariant_gauge_intertwining_and_orbit_invariance',
  'thm_hbdym_broken_gauge_zero_mode_and_u1_negative_controls',
  // Vibe.AsynchronousCovariantQCABounds (5 headline)
  'thm_acqb_iid_martingale_variance_and_crab_horizon',
  'thm_acqb_balanced_permutation_epoch_zero_imbalance',
  'thm_acqb_palindromic_and_pte_bch_commutator_cancellation',
  'thm_acqb_asynchronous_causal_diamond_lightcone',
  'thm_acqb_sharp_asynchronous_lorentz_dichotomy',
  // Vibe.InteractingModularLocalityAndSU2Mirror (5 headline)
  'thm_imlm_perturbative_non_gaussian_scaling',
  'thm_imlm_bisognano_wichmann_chord_profile',
  'thm_imlm_spin7_cayley_spectrum_and_su2_invariance',
  'thm_imlm_multisite_wilson_loop_gauge_invariance',
  'thm_imlm_golterman_shamir_composite_bound_state_separation',
  // Vibe.MultiHingeCurvedEPRLAndPageDynamics (5 headline)
  'thm_mhcp_two_hinge_delta4_curved_regge_cosine_and_flatness_peak',
  'thm_mhcp_barbero_immirzi_scaling_and_hinge_decoupling_separation',
  'thm_mhcp_cyclotomic_z9_qutrit_unitary_beat_closure',
  'thm_mhcp_hyperbolic_sink_growth_and_unitary_page_turnover',
  'thm_mhcp_hayden_preskill_petz_fidelity_and_decoupling_bound',
  // Vibe.WarpHierarchyModuliAndEFTClosure (5 headline)
  'thm_whme_barbieri_giudice_tuning_lower_bounds',
  'thm_whme_kk_bessel_ratio_and_lhc_hierarchy_bounds',
  'thm_whme_oblique_st_ellipsoid_and_decoupling',
  'thm_whme_radion_dm_exclusion_and_stiff_window',
  'thm_whme_cross_sector_nelson_barr_delta_neff_and_leptogenesis_locks',
  // Vibe.PotterHyperbolicAssociativeMesh (5 headline)
  'thm_pham_cmp_truth_table_completeness_and_mask_soundness',
  'thm_pham_simultaneous_multiview_binomial_count',
  'thm_pham_bitslice_extremum_exact_and_size_independent',
  'thm_pham_hyperbolic_shell_dominance_and_log_diameter',
  'thm_pham_unitary_isometry_and_no_attractor_obstruction',
  // Vibe.HyperbolicTreeOfKnowledge (5 headline)
  'thm_htok_potter_structure_code_range_containment',
  'thm_htok_hole_skipping_nxtdex_prvdex_correctness',
  'thm_htok_zero_move_grafting_commutativity',
  'thm_htok_three_bank_24cell_partition_and_18_cones',
  'thm_htok_dag_universal_cover_vs_minimal_cardinality',
  // Vibe.LocalNegativeCorrelationLorentz (5 headline)
  'thm_lncl_urn_depletion_zero_sum_and_inv_t_bound',
  'thm_lncl_quadratic_horizon_compression',
  'thm_lncl_markov_negative_correlation_variance',
  'thm_lncl_static_rate_bias_floor',
  'thm_lncl_multidock_causal_independence_and_variance',
  // Vibe.CurvedBackgroundD4BalabanRG (5 headline)
  'thm_cbdb_weyl_spectral_stability_coercivity_radius',
  'thm_cbdb_orthogonal_gauge_covariance_invariance',
  'thm_cbdb_curved_schur_complement_coercivity_preservation',
  'thm_cbdb_multistep_small_field_rg_contraction',
  'thm_cbdb_large_field_paramagnetic_instability_witness',
  // Vibe.MultiPlaquetteGaugeAndChiralMirrors (5 headline)
  'thm_mpgc_delta27_heisenberg_weyl_and_product_648',
  'thm_mpgc_octahedral_combinatorics_and_nonabelian_bianchi',
  'thm_mpgc_multi_vertex_gauss_covariance_and_invariance',
  'thm_mpgc_chsh_dephasing_threshold',
  'thm_mpgc_finite_subgroup_peierls_freezing_vs_continuous_sun',
  // Vibe.HyperbolicQLDPCScalingAndVaidyaHorizon (5 headline)
  'thm_hqvh_higher_order_covers_involution_free_and_euler_multiplicativity',
  'thm_hqvh_outgoing_vaidya_einstein_flux_conservation',
  'thm_hqvh_hayward_regular_core_critical_mass_and_schwarzschild_limit',
  'thm_hqvh_hayward_kretschmann_finiteness_vs_schwarzschild_blowup',
  'thm_hqvh_hyperbolic_bath_return_suppression_bound',
  // Vibe.ReversibleInteractionNets3434 (5 headline)
  'thm_rin_typed_half_edge_full_diamond_and_church_rosser',
  'thm_rin_commuting_square_k22_and_three_bank_embedding',
  'thm_rin_reversible_wake_bijection_and_multistep_rewind',
  'thm_rin_qutrit_zx_spider_algebra_over_ninth',
  'thm_rin_optimal_beta_duplication_and_lockfree_wave_equivalence',
  // Vibe.AssociativeHyperbolicInteractionNet (5 headline)
  'thm_ahin_associative_hashcons_congruence_soundness',
  'thm_ahin_dynamic_cone_rebalance_zero_collision',
  'thm_ahin_qutrit_zx_phase_gadget_optimizer_exact',
  'thm_ahin_bennett_pebbling_wake_reclamation_bijective',
  'thm_ahin_local_24port_combinator_packet_reversibility',
  // Vibe.ChainedHyperbolicAssociativeMemory (5 headline)
  'thm_cham_chained_record_injectivity_and_b4_capacity',
  'thm_cham_tropical_lorentz_voronoi_separation_and_descent',
  'thm_cham_hetero_associative_sequence_uniqueness_and_context_split',
  'thm_cham_b5_hyperbolic_volume_dominance_over_d4',
  'thm_cham_bennett_chained_cam_vs_unitary_no_attractor',
  // Vibe.LinkedQCAPersistentCarrier (5 headline)
  'thm_lqpc_gauss_invariant_confining_carrier_unitarity',
  'thm_lqpc_confining_gap_prevents_ballistic_dilution',
  'thm_lqpc_c_odd_cycle_mean_nonvanishing_and_c_even_zero',
  'thm_lqpc_wilson_memory_counterfactual_separation',
  'thm_lqpc_zero_link_bare_u_obstruction_preserved',
  // Vibe.UnitaryLocalLorentzBalancing (5 headline)
  'thm_ullb_unitary_12frame_register_bijection_and_exact_epoch_cancel',
  'thm_ullb_asynchronous_offset_invariance_across_docks',
  'thm_ullb_partial_epoch_o_inv_t_envelope_bound',
  'thm_ullb_static_rate_bias_nonvanishing_floor',
  'thm_ullb_fixed_clock_vs_unitary_cycle_separation',
  // Vibe.CurvedMomentumD4RGAndChiralMirrors (5 headline)
  'thm_cmrg_outward_interval_coercivity_certificate_sound',
  'thm_cmrg_nonabelian_gauge_covariance_preserves_spectrum',
  'thm_cmrg_unfixed_gauge_zero_mode_obstruction',
  'thm_cmrg_ginsparg_wilson_chiral_zero_mode_and_wall_decay',
  'thm_cmrg_smg_bilinear_vanishing_vs_golterman_shamir_control',
  // Vibe.BackreactingHorizonAndSystolicQLDPC (5 headline)
  'thm_bhsq_hayward_backreaction_monotone_and_extremal_regular',
  'thm_bhsq_unitary_page_turnover_and_subadditivity_bound',
  'thm_bhsq_curved_overlap_spin10_effective_sign_dichotomy',
  'thm_bhsq_gf3_chain_complex_exactness_and_metacheck_sound',
  'thm_bhsq_exhaustive_low_weight_logical_exclusion_certificate',
  // Vibe.HyperbolicVectorIndexAndTriBankFilter (5 headline)
  'thm_hvit_e8_membership_and_voronoi_bound',
  'thm_hvit_tribank_48bit_packing_injective_and_zero_fn',
  'thm_hvit_tribank_o1_lca_upper_bound_sound',
  'thm_hvit_ternary_5trit_byte_packing_and_mulfree_dot',
  'thm_hvit_deterministic_hyperbolic_routing_loop_free',
  // Vibe.CoxeterTreeCRDTAndOverlayDHT (5 headline)
  'thm_ccrdt_join_semilattice_comm_assoc_idem',
  'thm_ccrdt_cycle_free_concurrent_move_invariant',
  'thm_ccrdt_incomparable_graft_zero_move_commute',
  'thm_cdht_commuting_square_detour_preserves_endpoint',
  'thm_cdht_zero_table_routing_terminates_and_log_diameter',
  // Vibe.ReversibleBijectiveDBAndAscLog (5 headline)
  'thm_rbda_asclog_multiview_completeness_and_index_ratio',
  'thm_rbda_datalog_monotone_fixpoint_termination',
  'thm_rbda_wakedb_sum3_tx_bijection_and_arbitrary_scrub',
  'thm_rbda_bijective_fsm_automatic_saga_rollback',
  'thm_rbda_congruence_closure_preserves_relational_denotation',
  // Vibe.IsotropicRollbackWaveEngine (5 headline)
  'thm_irwe_lifting_verlet_step_exact_bijection',
  'thm_irwe_multistep_zero_snapshot_rollback_exact',
  'thm_irwe_late_input_rollback_matches_authoritative',
  'thm_irwe_d4_fourth_moment_isotropy_cancels_oa2',
  'thm_irwe_lossy_bitshift_non_invertible_control',
  // Vibe.BulkHuskNavigation (5 headline)
  'thm_bhn_dive_traverse_surface_shortcut_and_focusing_cost',
  'thm_bhn_commuting_square_slipstream_exact_bypass',
  'thm_bhn_reversible_bulk_lookahead_and_wake_rudder_bijection',
  'thm_bhn_bulk_depth_warp_shadow_monotone',
  'thm_bhn_strict_one_hop_locality_and_partial_trace_no_signaling',
  // Vibe.DynamicalEntanglementAndEREPR (5 headline)
  'thm_deer_partial_trace_no_signaling_exact',
  'thm_deer_chsh_lhv_bound_vs_tsirelson_and_dilution_wall',
  'thm_deer_exact_cyclotomic_qutrit_teleportation_and_swap',
  'thm_deer_ame43_maximal_bipartite_entanglement_and_monogamy',
  'thm_deer_hyperbolic_bulk_chord_log_vs_husk_linear',
  // Vibe.FaultTolerantHyperbolicQutritComputer (5 headline)
  'thm_ftq_golay11_distillation_beats_bare',
  'thm_ftq_ame43_all_bipartitions_bijective',
  'thm_ftq_quantum_switch_noncommutative_witness',
  'thm_ftq_qasc_reversible_comparator_bijection',
  'thm_ftq_single_shot_spacetime_advantage',
  // Vibe.CovariantMultiloopLorentzProtection (5 headline)
  'thm_cmlp_discrete_conjugacy_forces_equal_step_weights_and_ward_zero',
  'thm_cmlp_local_12_144_odometer_bijection_all_async_offsets',
  'thm_cmlp_three_bank_1728_odometer_bijection',
  'thm_cmlp_all_order_wf4_orbit_annihilates_rank2_quadrupole',
  'thm_cmlp_f4_coxeter_order12_zero_extra_bits_vs_v1_obstruction',
  // Vibe.CanonicalLinkBase (5 headline)
  'thm_clb_spinor_sign_link_resolves_odd_3k_obstruction',
  'thm_clb_ustar_gauge_covariant_unitarity_and_v1_vacuum_fixed_point',
  'thm_clb_loop_nucleation_threshold_and_persistence_bound',
  'thm_clb_cyclotomic_w2_and_lps_link_invertibility_and_freezing_escape',
  'thm_clb_nonregression_zero_link_u0_obstructions_intact',
  // Vibe.NoncyclicLorentzChromaticOdometer (5 headline)
  'thm_nlco_noncyclic_sign_lift_ballistic_escape_and_speed_ceilings',
  'thm_nlco_exact_chromatic_numbers_d4_and_3434_distance2',
  'thm_nlco_compressed_crt_chromatic_odometer_and_galois_bound',
  'thm_nlco_foliation_free_causal_diamond_commutation_and_invariance',
  'thm_nlco_o41_zsqrt2_discrete_boost_form_and_lightcone_covariance',
  // Vibe.QuantumDarwinismAndNonamenableKMS (5 headline)
  'thm_qdk_pointer_branching_reduced_density_redundancy',
  'thm_qdk_pure_state_darwinism_conservation_and_plateau',
  'thm_qdk_discrete_kms_ratio_and_jarzynski_crooks',
  'thm_qdk_nonamenable_shell_growth_and_wall_return_bound',
  'thm_qdk_horosphere_port_split_and_unitary_flux_continuity',
  // Vibe.CurvedD4OverlapA1AndAreaLawJacobson (5 headline)
  'thm_curved_overlap_ginsparg_wilson_and_chiral_decomposition',
  'thm_seeley_dewitt_sakharov_weyl_weight_and_scalar_threshold',
  'thm_d4_curved_metric_stencil_isotropy_and_moment_projection',
  'thm_klein_relative_entropy_nonneg_and_modular_first_law',
  'thm_orthogonal_kbody_parseval_and_bw_projection_optimality',
  // Vibe.D4PlasticPeierlsAndNonlinearBalaban (5 headline)
  'thm_dppnb_d4_triangular_plastic_peierls_induction',
  'thm_dppnb_s3_centered_score_haar_variance_and_multilink_dobrushin',
  'thm_dppnb_total_covariance_conditional_contact_and_cutoff_mark',
  'thm_dppnb_nonlinear_small_field_balaban_hessian_stability',
  'thm_dppnb_d4_large_field_peierls_suppression_and_crossover_honesty',
  // Vibe.UnquenchedSpin7ChiralSMG (5 headline)
  'thm_usmg_kramers_determinant_nonneg_and_paired_positivity',
  'thm_usmg_spin7_28_bilinear_symmetry_cancellation',
  'thm_usmg_unquenched_reweighting_and_covariance_backreaction',
  'thm_usmg_symplectic_leapfrog_reversibility_and_volume_preservation',
  'thm_usmg_luttinger_zero_and_two_pole_gap',
  // Vibe.HyperbolicRadionAndModularFlavor (5 headline)
  'thm_hrmf_discrete_casimir_tridiagonal_monotone_runaway',
  'thm_hrmf_discrete_gw_action_and_negative_controls',
  'thm_hrmf_gw_stabilization_optimum_and_naturalness',
  'thm_hrmf_a4_fixed_point_tau_i_obstructions',
  'thm_hrmf_a4_fixed_point_tau_omega_and_dof_identifiability',
  // Vibe.CongruenceQLDPCQPUAndEEGPrereg (5 headline)
  'thm_cqpe_congruence_euler_rate_and_dual_cocycle_orthogonality',
  'thm_cqpe_principal_congruence_trace_lower_bound_and_systole',
  'thm_cqpe_zero_leakage_qutrit_embedding_and_hoeffding_budget',
  'thm_cqpe_ssa_laminarity_and_gaussian_petz_recovery_bound',
  'thm_cqpe_split_brain_callosotomy_margin_lift_and_graded_unity',
  // Vibe.MultiscaleParticlesToAtoms (5 headline)
  'thm_mpa_horosphere_33_layer_scale_span_and_symanzik_decay',
  'thm_mpa_amr_patch_gauss_flux_conservation',
  'thm_mpa_fermat_y_junction_beats_delta_string_and_triangle',
  'thm_mpa_pauli_antisymmetry_excludes_double_occupancy_and_splits_he',
  'thm_mpa_unitary_radiative_capture_and_energy_conservation',
  // Vibe.HuskConfinementAnd4p1DLocalization (5 headline)
  'thm_hcl_evanescent_bulk_reflection_and_band_trichotomy',
  'thm_hcl_horosphere_port_split_and_selective_confinement',
  'thm_hcl_warped_zero_mode_and_jackiw_rebbi_normalizability',
  'thm_hcl_yukawa_kk_tower_ir_newton_convergence',
  'thm_hcl_o41_spatial_vs_so31_husk_lorentz_separation',
  // Vibe.GaussCodazziHuskGravityAndDeSitterDrift (5 headline)
  'thm_gchd_horosphere_gauss_codazzi_flatness_cancellation',
  'thm_gchd_bent_husk_extrinsic_gauss_codazzi_and_israel_trace',
  'thm_gchd_ppn_gamma_one_and_light_deflection_separation',
  'thm_gchd_busemann_drift_desitter_isometric_embedding',
  'thm_gchd_heat_kernel_spectral_dimension_positivity_and_product_additivity',
  // Vibe.LorentzRGSelfSyncAndFiniteLinkGauge (5 headline)
  'thm_lrfl_ir_attractive_lorentz_rg_contraction_and_repulsive_control',
  'thm_lrfl_kuramoto_phase_locking_lyapunov_descent_and_sync_restoration',
  'thm_lrfl_off_axis_lorentz_contraction_time_dilation_and_interval_invariance',
  'thm_lrfl_finite_j_peter_weyl_link_dimension_and_tail_truncation_bound',
  'thm_lrfl_discrete_maxwell_gauss_bianchi_and_transverse_helicity_rank',
  // Vibe.YangMillsCrossoverAndTightBalaban (5 headline)
  'thm_ymcb_su3_det1_projection_and_s3_gradient_sharpening',
  'thm_ymcb_strong_coupling_collatz_wielandt_push_and_dual_fail',
  'thm_ymcb_exact_chordal_commutator_coercivity_and_optimal_eps',
  'thm_ymcb_tight_balaban_twostep_schur_and_uv_compression',
  'thm_ymcb_detailed_balance_crossover_and_delta27_gap',
  // Vibe.ChiralOverlapLuscherAndGaugedSMG (5 headline)
  'thm_colg_overlap_ginsparg_wilson_and_luscher_chiral_algebra',
  'thm_colg_atiyah_singer_index_trace_and_mode_pairing',
  'thm_colg_luscher_berry_curvature_antisymmetry_reality_and_anomaly_cancellation',
  'thm_colg_gauged_su2_kramers_positivity_and_wilson_plaquette_invariance',
  'thm_colg_gauged_symplectic_hmc_reversibility_and_smg_bilinear_protection',
  // Vibe.DynamicalHuskBackreactionAndQuadrupoleGW (5 headline)
  'thm_dhbg_ekg_misner_sharp_hamiltonian_and_lapse_collapse',
  'thm_dhbg_ekg_bianchi_momentum_constraint_compatibility',
  'thm_dhbg_quadrupole_tt_projector_and_einstein_luminosity',
  'thm_dhbg_d4_symanzik_stencil_isotropy_vs_cubic_z3',
  'thm_dhbg_ads5_sms_friedmann_raychaudhuri_and_uv_crossover',
  // Vibe.ParameterFreeYukawaAndK19Bounds (5 headline)
  'thm_pfyk_fixed_point_yukawa_rank_collapse_and_degeneracy',
  'thm_pfyk_cp_fixed_point_jarlskog_vanishing',
  'thm_pfyk_koide_two_thirds_identity',
  'thm_pfyk_modular_departure_hierarchy_scaling',
  'thm_pfyk_pell_lambda_r_k19_unique_bracket',
  // Vibe.UnifiedUStarMicroscopicComposites (5 headline)
  'thm_uumc_z3_link_matter_gauss_commutation_and_string_tension',
  'thm_uumc_d4_3d_stencil_rank4_isotropy_and_gauss_poisson_uniqueness',
  'thm_uumc_two_fermion_pauli_exchange_splitting_and_bosonic_collapse',
  'thm_uumc_microscopic_dipole_tree_unitarity_and_exponential_bath_growth',
  'thm_uumc_2d_plaquette_ks_exact_curl_gauss_c_odd_null_and_scale_ceiling',
  // Vibe.RealHumanEEGUnityBoundaryAudit (5 headline)
  'thm_rheg_gaussian_mi_nonneg_and_scale_invariance',
  'thm_rheg_gaussian_petz_wiener_fidelity_bound',
  'thm_rheg_laminar_noncrossing_and_bipartition_symmetry',
  'thm_rheg_page_trend_and_wilcoxon_null_moments',
  'thm_rheg_volume_conduction_mixing_inflation',
  // Vibe.AsymptoticQLDPCAndNonamenableThermodynamics (5 headline)
  'thm_aqnt_congruence_trace_systole_lower_bound',
  'thm_aqnt_bethe_uniqueness_vs_reconstruction_ordering',
  'thm_aqnt_husk_bulk_landauer_keeping_budget',
  'thm_aqnt_wilson_interval_and_threshold_crossing',
  'thm_aqnt_pointer_fragment_cmi_monotonicity_and_no_signaling',
] as const

const scriptDir = dirname(fileURLToPath(import.meta.url))
const root = resolve(scriptDir, '..')
const proofDir = join(root, 'code', 'proof')
const leanFile = join(proofDir, 'Vibe.lean')
const statementsPath = join(proofDir, 'Statements.lean')
const comparatorPath = join(proofDir, 'comparator.json')
const lakefilePath = join(proofDir, 'lakefile.toml')
const toolchainPath = join(proofDir, 'lean-toolchain')

// Explicit audited allowlist for `open scoped Classical` and tactic `classical` in active
// modules (global `open Classical` remains unconditionally forbidden everywhere). Any other
// active `.lean` file introducing `open scoped Classical` or tactic `classical` fails closed.
const AUDITED_CLASSICAL_ALLOWLIST = new Set<string>([
  'Vibe/Compute/Association.lean',
  'Vibe/Compute/Boundary.lean',
  'Vibe/Compute/Charge.lean',
  'Vibe/Compute/CoxeterOrbit3434.lean',
  'Vibe/Compute/LineEmbedding3434.lean',
  'Vibe/Compute/Lumpability.lean',
  'Vibe/Compute/Round.lean',
  'Vibe/LogicEmergence.lean',
])

const TOP_LEVEL_DECL_RE =
  /^(?:(?:private|public|protected|noncomputable|unsafe|partial|meta)\s+)*(?:theorem|lemma|def|abbrev|structure|inductive|class|instance|axiom|example|namespace|section|end|set_option|open|variable|universe|#|attribute|@\[)/

export type TheoremDecl = {
  readonly file: string
  readonly shortName: string
  readonly fullName: string
  readonly kind: 'headline' | 'exported_helper' | 'private_helper'
}

export function stripLeanComments(src: string): string {
  return stripLeanCommentsAndStrings(src)
}

function extractDeclBlock(codeLines: readonly string[], startIdx: number): string {
  const block: string[] = [codeLines[startIdx]!]
  for (let j = startIdx + 1; j < codeLines.length; j++) {
    const line = codeLines[j]!
    if (line.length > 0 && !/^\s/.test(line) && TOP_LEVEL_DECL_RE.test(line)) {
      break
    }
    block.push(line)
  }
  return block.join('\n')
}

function isBoolFlagStructSmuggling(compactSig: string, compactBody: string): boolean {
  const colonIdx = compactSig.indexOf(':')
  if (colonIdx < 0) return false
  const returnType = compactSig.slice(colonIdx + 1).trim()
  if (/[∀∃]|forall\b|exists\b/.test(returnType)) {
    return false
  }
  const hasBoolFieldEq = /\b[A-Za-z0-9_']+\.[A-Za-z0-9_']+\s*=\s*(?:true|false)\b/.test(returnType)
  if (!hasBoolFieldEq) {
    return false
  }
  const trivialBoolProof =
    /^(?:by\s+)?(?:rfl|decide|simp(?:\s*\[[^\]]*\])?|trivial)$/.test(compactBody) ||
    /^(?:by\s+)?(?:refine\s+)?⟨\s*(?:(?:by\s+)?(?:rfl|decide|trivial))(?:\s*,\s*(?:(?:by\s+)?(?:rfl|decide|trivial)))*\s*⟩$/.test(
      compactBody,
    ) ||
    /^by\s+constructor\s*<;>\s*(?:rfl|decide|trivial)$/.test(compactBody)
  return trivialBoolProof
}

function isTrivialTautologyProofBody(compactBody: string, compactSig = ''): boolean {
  return (
    /^(?:by\s+)?(?:rfl|Iff\.rfl|Eq\.refl\s+\S+|trivial)$/.test(compactBody) ||
    /^by\s+simp$/.test(compactBody) ||
    /^by\s+constructor\s*<;>\s*(?:rfl|trivial|decide)$/.test(compactBody) ||
    /^(?:by\s+)?⟨\s*(?:rfl|Iff\.rfl|trivial)(?:\s*,\s*(?:rfl|Iff\.rfl|trivial))*\s*⟩$/.test(
      compactBody,
    ) ||
    /^fun\b[^=>]*=>\s*(?:rfl|Iff\.rfl|trivial|⟨\s*(?:rfl|Iff\.rfl|trivial)(?:\s*,\s*(?:rfl|Iff\.rfl|trivial))*\s*⟩)$/.test(
      compactBody,
    ) ||
    /^by\s+intro\b[^;]*;\s*(?:rfl|Iff\.rfl|trivial)$/.test(compactBody) ||
    /^by\s+rw\s*\[\s*[A-Za-z0-9_'.←\s]+\s*\]$/.test(compactBody) ||
    isBoolFlagStructSmuggling(compactSig, compactBody)
  )
}

export const OVERCLAIMED_HEADLINE_SUBSTRINGS = [
  'clay_millennium',
  'millennium_solved',
  'human_eeg',
  'quantum_gravity_solved',
  'continuum_ym_proved',
  'continuum_4d_proved',
  'qualia_proved',
] as const

export const OVERCLAIMED_HEADLINE_ALLOWLIST = new Set<string>()

export function verifyNoQuarantinedImports(label: string, codeOnly: string): string[] {
  const errors: string[] = []
  const impRe = /^[ \t]*(?:(?:public|private|meta)[ \t]+)*import[ \t]+(Vibe\.[A-Za-z0-9_.']+)/gm
  let m: RegExpExecArray | null
  while ((m = impRe.exec(codeOnly)) !== null) {
    const target = m[1]!
    if (QUARANTINED_LEGACY_MODULES.has(target)) {
      errors.push(`${label}: active module imports quarantined_legacy module \`${target}\``)
    }
  }
  return errors
}

const MIN_SCOPE_DESCRIPTION_CHARS = 20

export function verifyBoundaryScopeContract(
  label: string,
  rawSrc: string,
  layer: EpistemicLayer,
): string[] {
  if (layer !== 'effective_bridge' && layer !== 'frontier_boundary') {
    return []
  }
  const errors: string[] = []
  const head = rawSrc.split('\n').slice(0, 60).join('\n')
  const openIdx = head.indexOf('/-!')
  if (openIdx < 0) {
    errors.push(
      `${label}: boundary module (${layer}) missing top-of-file \`/-! ... -/\` module docstring with \`Scope:\` and \`Does not prove:\` within first 60 lines`,
    )
    return errors
  }
  const closeIdx = rawSrc.indexOf('-/', openIdx + 3)
  if (closeIdx < 0) {
    errors.push(`${label}: unclosed top-of-file \`/-!\` module docstring`)
    return errors
  }
  const docHead = rawSrc.slice(openIdx, Math.min(closeIdx + 2, head.length))
  const scopeMatch = /(?:^|\n)[ \t]*Scope:[ \t]*([^\n]*)/.exec(docHead)
  if (!scopeMatch || scopeMatch[1]!.trim().length === 0) {
    errors.push(
      `${label}: boundary module (${layer}) missing \`Scope:\` line inside top-of-file \`/-! ... -/\` docstring within first 60 lines`,
    )
  } else if (scopeMatch[1]!.trim().length < MIN_SCOPE_DESCRIPTION_CHARS) {
    errors.push(
      `${label}: boundary module (${layer}) \`Scope:\` description is too short (${scopeMatch[1]!.trim().length} < ${MIN_SCOPE_DESCRIPTION_CHARS} chars)`,
    )
  }
  const doesNotMatch = /(?:^|\n)[ \t]*Does not prove:[ \t]*([^\n]*)/.exec(docHead)
  if (!doesNotMatch || doesNotMatch[1]!.trim().length === 0) {
    errors.push(
      `${label}: boundary module (${layer}) missing \`Does not prove:\` line inside top-of-file \`/-! ... -/\` docstring within first 60 lines`,
    )
  } else if (doesNotMatch[1]!.trim().length < MIN_SCOPE_DESCRIPTION_CHARS) {
    errors.push(
      `${label}: boundary module (${layer}) \`Does not prove:\` description is too short (${doesNotMatch[1]!.trim().length} < ${MIN_SCOPE_DESCRIPTION_CHARS} chars)`,
    )
  }
  return errors
}

export function verifyStatementsManifest(
  statementsCodeOnly: string,
  headlineDecls: readonly TheoremDecl[],
): string[] {
  const missing = headlineDecls
    .filter(d => !statementsCodeOnly.includes(`@${d.fullName}`))
    .map(d => d.fullName)
  if (missing.length === 0) {
    return []
  }
  return [
    `Statements.lean missing ${missing.length} headline theorem reference(s): ${missing.slice(0, 10).join(', ')}`,
  ]
}

export function scanLeanFile(
  label: string,
  rawSrc: string,
  requireRootVibe: boolean,
): {
  readonly codeOnly: string
  readonly decls: TheoremDecl[]
  readonly errors: string[]
  readonly auditedClassicalUses: number
} {
  const codeOnly = stripLeanComments(rawSrc)
  const errors: string[] = []
  const decls: TheoremDecl[] = []
  const scopeStack: Array<{ readonly kind: 'namespace' | 'section'; readonly name: string }> = []
  let hasRootVibe = false

  const rawLines = rawSrc.split('\n')
  const codeLines = codeOnly.split('\n')
  let pendingHelperTag = false

  for (let idx = 0; idx < codeLines.length; idx++) {
    const rawLine = (rawLines[idx] ?? '').trim()
    const line = (codeLines[idx] ?? '').trim()

    if (/^--\s*\[helper\]/.test(rawLine)) {
      pendingHelperTag = true
      continue
    }

    if (line.length === 0) {
      continue
    }

    const nsMatch = /^namespace\s+([A-Za-z0-9_.']+)/.exec(line)
    if (nsMatch) {
      const name = nsMatch[1]!
      if (name === 'Vibe' && scopeStack.length === 0) {
        hasRootVibe = true
      }
      scopeStack.push({ kind: 'namespace', name })
      pendingHelperTag = false
      continue
    }

    const secMatch = /^section\s+([A-Za-z0-9_.']+)/.exec(line)
    if (secMatch) {
      scopeStack.push({ kind: 'section', name: secMatch[1]! })
      pendingHelperTag = false
      continue
    }

    const endMatch = /^end\s+([A-Za-z0-9_.']+)/.exec(line)
    if (endMatch) {
      const name = endMatch[1]!
      const top = scopeStack.pop()
      if (!top || top.name !== name) {
        errors.push(`${label}: mismatched end ${name} (expected ${top?.name ?? 'none'})`)
      }
      pendingHelperTag = false
      continue
    }

    const thmMatch =
      /^(?:(private|public|protected)\s+)?(?:theorem|lemma)\s+([A-Za-z0-9_'.?]+)/.exec(line)
    if (thmMatch) {
      const isPrivate = thmMatch[1] === 'private'
      const shortName = thmMatch[2]!
      const nsPrefix = scopeStack
        .filter(s => s.kind === 'namespace')
        .map(s => s.name)
      const fullName = nsPrefix.length > 0 ? `${nsPrefix.join('.')}.${shortName}` : shortName
      const kind: TheoremDecl['kind'] = isPrivate
        ? 'private_helper'
        : pendingHelperTag
          ? 'exported_helper'
          : 'headline'
      decls.push({ file: label, shortName, fullName, kind })

      // Headline Anti-Tautology Gate & Overclaimed Headline Name Lint:
      // 1. Fail closed on pure 1-line rfl/Iff.rfl/trivial/by simp/constructor <;> rfl/Bool-flag
      //    struct smuggling/rw [h] proofs on active headline declarations (`theorem` or `lemma`).
      // 2. Fail closed on overclaiming substrings in active headline declaration identifiers.
      if (kind === 'headline') {
        const lowerName = shortName.toLowerCase()
        if (!OVERCLAIMED_HEADLINE_ALLOWLIST.has(shortName)) {
          for (const sub of OVERCLAIMED_HEADLINE_SUBSTRINGS) {
            if (lowerName.includes(sub)) {
              errors.push(
                `${label}: headline theorem \`${shortName}\` contains overclaiming substring \`${sub}\` (rename truthfully or tag helper with \`-- [helper]\`)`,
              )
            }
          }
        }
        const block = extractDeclBlock(codeLines, idx)
        const assignIdx = block.indexOf(':=')
        if (assignIdx >= 0) {
          const compactSig = block.slice(0, assignIdx).trim().replace(/\s+/g, ' ')
          const compactBody = block.slice(assignIdx + 2).trim().replace(/\s+/g, ' ')
          if (isTrivialTautologyProofBody(compactBody, compactSig)) {
            errors.push(
              `${label}: headline theorem \`${shortName}\` has trivial tautology proof body \`${compactBody.slice(0, 80)}\` (prove substantively or tag with \`-- [helper]\`)`,
            )
          }
        }
      }

      pendingHelperTag = false
      continue
    }

    pendingHelperTag = false
  }

  if (scopeStack.length > 0) {
    errors.push(`${label}: unclosed namespace/section blocks: ${scopeStack.map(s => s.name).join(', ')}`)
  }
  if (requireRootVibe && !hasRootVibe) {
    errors.push(`${label}: missing root \`namespace Vibe\` / \`end Vibe\` block`)
  }
  if (!/\bset_option\s+autoImplicit\s+false\b/.test(codeOnly)) {
    errors.push(`${label}: missing \`set_option autoImplicit false\``)
  }

  for (const [tokenLabel, re] of [
    ['sorry', /\bsorry\b/g],
    ['admit', /\badmit\b/g],
    ['sorryAx', /\bsorryAx\b/g],
    ['axiom', /\baxiom\b/g],
    ['opaque', /\bopaque\b/g],
    ['native_decide', /\bnative_decide\b/g],
    ['unsafe', /\bunsafe\b/g],
    ['implemented_by', /\bimplemented_by\b/g],
    ['open Classical', /\bopen\s+Classical\b/g],
    ['import Mathlib', /(?:^|\n)[ \t]*(?:public[ \t]+)?import[ \t]+Mathlib[ \t]*(?=\n|$)/g],
  ] as const) {
    const matches = codeOnly.match(re) ?? []
    if (matches.length > 0) {
      errors.push(`${label}: forbidden \`${tokenLabel}\` found (${matches.length} occurrence(s))`)
    }
  }

  // Anti-Fake-Proof Gate: fail closed on vacuous dummy-Prop-struct witness literals
  // such as `⟨True, True, ..., False⟩`.
  const vacuousStructMatches =
    codeOnly.match(/⟨\s*(?:True|False)\s*,\s*(?:True|False)(?:\s*,\s*(?:True|False))*\s*⟩/g) ?? []
  if (vacuousStructMatches.length > 0) {
    errors.push(
      `${label}: forbidden vacuous Prop-struct witness literal (${vacuousStructMatches.length} occurrence(s), e.g. ${vacuousStructMatches[0]})`,
    )
  }

  // Explicitly audit `open scoped Classical` and tactic `classical` (fail closed outside allowlist).
  const openScopedClassicalMatches = codeOnly.match(/\bopen\s+scoped\s+Classical\b/g) ?? []
  const tacticClassicalLineMatches = codeOnly.match(/(?:^|\n)[ \t]*classical\b/gm) ?? []
  const tacticClassicalSemiMatches = codeOnly.match(/;\s*classical\b/g) ?? []
  const auditedClassicalUses =
    openScopedClassicalMatches.length +
    tacticClassicalLineMatches.length +
    tacticClassicalSemiMatches.length
  if (auditedClassicalUses > 0 && !AUDITED_CLASSICAL_ALLOWLIST.has(label)) {
    errors.push(
      `${label}: unallowlisted classical usage (open scoped Classical=${openScopedClassicalMatches.length}, tactic classical=${tacticClassicalLineMatches.length + tacticClassicalSemiMatches.length}); audit explicitly or remove`,
    )
  }

  return { codeOnly, decls, errors, auditedClassicalUses }
}

function toolchainDirName(spec: string): string {
  return spec.replace(/\//g, '--').replace(/:/g, '---')
}

export function findLocalLeanToolchain(spec: string): {
  readonly elanHome: string
  readonly toolchainsDir: string
  readonly matchedDir: string | null
  readonly lakeBin: string | null
  readonly leanBin: string | null
  readonly accessError: string | null
} {
  const elanHome = process.env.ELAN_HOME ?? join(homedir(), '.elan')
  const toolchainsDir = join(elanHome, 'toolchains')
  const expectedName = toolchainDirName(spec)
  const exeSuffix = process.platform === 'win32' ? '.exe' : ''

  try {
    let toolchainsDirExists = false
    try {
      toolchainsDirExists = statSync(toolchainsDir).isDirectory()
    } catch (statErr) {
      if ((statErr as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw statErr
      }
    }

    if (toolchainsDirExists) {
      const entries = readdirSync(toolchainsDir)
      const exactMatch = entries.find(entry => entry === expectedName)

      if (exactMatch) {
        const matchedDir = join(toolchainsDir, exactMatch)
        const lakeBin = join(matchedDir, 'bin', `lake${exeSuffix}`)
        const leanBin = join(matchedDir, 'bin', `lean${exeSuffix}`)

        if (existsSync(lakeBin) && existsSync(leanBin)) {
          return { elanHome, toolchainsDir, matchedDir, lakeBin, leanBin, accessError: null }
        }
        return {
          elanHome,
          toolchainsDir,
          matchedDir,
          lakeBin: null,
          leanBin: null,
          accessError: `matched toolchain ${matchedDir} is missing bin/lake or bin/lean`,
        }
      }

      const otherLeanToolchains = entries.filter(entry => entry.startsWith('leanprover--lean4---'))
      return {
        elanHome,
        toolchainsDir,
        matchedDir: null,
        lakeBin: null,
        leanBin: null,
        accessError:
          otherLeanToolchains.length > 0
            ? `required toolchain ${spec} (${expectedName}) not found in ${toolchainsDir} (found: ${otherLeanToolchains.join(', ')})`
            : `required toolchain ${spec} (${expectedName}) not found in ${toolchainsDir}`,
      }
    }

    const elanLake = join(elanHome, 'bin', `lake${exeSuffix}`)
    const elanLean = join(elanHome, 'bin', `lean${exeSuffix}`)
    if (existsSync(elanLake) && existsSync(elanLean)) {
      const versionRes = spawnSync(elanLean, ['--version'], { encoding: 'utf8' })
      const versionOut = `${versionRes.stdout ?? ''} ${versionRes.stderr ?? ''}`.trim()
      if (versionRes.status === 0 && versionOut.includes(EXPECTED_LEAN_VERSION)) {
        return {
          elanHome,
          toolchainsDir,
          matchedDir: dirname(elanLake),
          lakeBin: elanLake,
          leanBin: elanLean,
          accessError: null,
        }
      }
      return {
        elanHome,
        toolchainsDir,
        matchedDir: null,
        lakeBin: null,
        leanBin: null,
        accessError: `local lean at ${elanLean} does not match required ${spec} (got: ${versionOut || 'unreadable'})`,
      }
    }

    return {
      elanHome,
      toolchainsDir,
      matchedDir: null,
      lakeBin: null,
      leanBin: null,
      accessError: null,
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return {
      elanHome,
      toolchainsDir,
      matchedDir: null,
      lakeBin: null,
      leanBin: null,
      accessError: message,
    }
  }
}

function auditPrintAxioms(
  lakeBin: string,
  leanBin: string,
  env: NodeJS.ProcessEnv,
  headlineDecls: readonly TheoremDecl[],
): { readonly passed: boolean; readonly summary: string; readonly errors: string[] } {
  const lines = [
    'import Vibe',
    ...headlineDecls.map(d => `#print axioms ${d.fullName}`),
  ]
  const input = `${lines.join('\n')}\n`
  const scratchDir = join(root, 'tmp')
  mkdirSync(scratchDir, { recursive: true })
  const scratchPath = join(scratchDir, 'check-lean-print-axioms.lean')
  writeFileSync(scratchPath, input, 'utf8')

  const res = spawnSync(lakeBin, ['env', leanBin, scratchPath], {
    cwd: proofDir,
    encoding: 'utf8',
    env,
    maxBuffer: 64 * 1024 * 1024,
  })

  const errors: string[] = []
  if (res.error) {
    return { passed: false, summary: 'failed to invoke lean', errors: [res.error.message] }
  }
  if (res.status !== 0) {
    errors.push(`#print axioms lean exited with code ${res.status ?? 1}`)
    if (res.stderr.trim()) errors.push(res.stderr.trim())
    if (res.stdout.trim()) errors.push(res.stdout.trim())
    return { passed: false, summary: 'lean #print axioms failed', errors }
  }

  const rawOutputLines = res.stdout
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0)

  const outputLines: string[] = []
  for (const rawLine of rawOutputLines) {
    if (
      outputLines.length > 0 &&
      !rawLine.startsWith("'") &&
      outputLines[outputLines.length - 1]!.includes('depends on axioms: [') &&
      !outputLines[outputLines.length - 1]!.endsWith(']')
    ) {
      outputLines[outputLines.length - 1] = `${outputLines[outputLines.length - 1]!} ${rawLine}`
    } else {
      outputLines.push(rawLine)
    }
  }

  const seenNames = new Set<string>()
  const axiomUsage = new Map<string, number>()

  for (const line of outputLines) {
    // Names may contain an apostrophe (primed names), so match up to the fixed phrase, not the first quote.
    const noneMatch = /^'(.+)' does not depend on any axioms$/.exec(line)
    if (noneMatch) {
      seenNames.add(noneMatch[1]!)
      continue
    }

    const depMatch = /^'(.+)' depends on axioms: \[([^\]]*)\]$/.exec(line)
    if (depMatch) {
      const name = depMatch[1]!
      seenNames.add(name)
      const axioms = depMatch[2]!
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0)
      for (const ax of axioms) {
        axiomUsage.set(ax, (axiomUsage.get(ax) ?? 0) + 1)
        if (!ALLOWED_AXIOMS.has(ax)) {
          errors.push(`disallowed axiom \`${ax}\` in ${name}`)
        }
      }
      continue
    }

    errors.push(`unexpected #print axioms line: ${line}`)
  }

  for (const d of headlineDecls) {
    if (!seenNames.has(d.fullName)) {
      errors.push(`missing #print axioms output for ${d.fullName}`)
    }
  }

  const usageSummary =
    axiomUsage.size === 0
      ? 'none'
      : [...axiomUsage.entries()]
          .sort((a, b) => a[0].localeCompare(b[0]))
          .map(([ax, count]) => `${ax}(${count})`)
          .join(', ')

  return {
    passed: errors.length === 0,
    summary: `${seenNames.size}/${headlineDecls.length} audited; axioms=[${usageSummary}]`,
    errors,
  }
}

export type ComparatorTheorem = {
  readonly name: string
  readonly module: string
  readonly signature: string
  readonly axioms: readonly string[]
  readonly defBodyHash: string
}

export type ComparatorFreeze = {
  readonly toolchain: string
  readonly theoremCount: number
  readonly allowedAxioms: readonly string[]
  readonly definitionCount: number
  readonly definitionHashes: Readonly<Record<string, string>>
  readonly theorems: readonly ComparatorTheorem[]
}

function buildKernelInspectorSource(
  preambleLines: readonly string[],
  sortedNames: readonly string[],
): string {
  const leanNames = sortedNames.map(n => `  \`${n}`).join(',\n')
  return [
    ...preambleLines,
    '',
    'open Lean Meta',
    '',
    'private def cmpIsTrackedMod (modName : String) : Bool :=',
    '  modName.startsWith "Vibe." || modName == "Vibe" || modName.startsWith "Work." || modName == "Work" || modName == "<local>"',
    '',
    'private def cmpMix64 (h : UInt64) (x : UInt64) : UInt64 :=',
    '  (h ^^^ x) * 0x100000001b3',
    '',
    'private def cmpMixStr (h : UInt64) (s : String) : UInt64 :=',
    '  s.toUTF8.foldl (fun acc b => cmpMix64 acc b.toUInt64) h',
    '',
    'private def cmpHex64 (x : UInt64) : String :=',
    '  let digits := "0123456789abcdef".toList',
    '  Id.run do',
    '    let mut out := ""',
    '    let mut v := x',
    '    for _ in [:16] do',
    '      let d := ((v >>> (60 : UInt64)) &&& 0xf).toNat',
    '      out := out.push (digits.getD d \'0\')',
    '      v := v <<< 4',
    '    return out',
    '',
    'private def cmpDigestStr (s : String) : String :=',
    '  let h1 := cmpMixStr 0xcbf29ce484222325 s',
    '  let h2 := cmpMixStr 0x84222325cbf29ce4 (s ++ "|v2")',
    '  cmpHex64 h1 ++ cmpHex64 h2',
    '',
    'private def cmpHashExprIter (e : Expr) : String := Id.run do',
    '  let mut h1 : UInt64 := 0xcbf29ce484222325',
    '  let mut h2 : UInt64 := 0x84222325cbf29ce4',
    '  let mut stack : List Expr := [e]',
    '  while !stack.isEmpty do',
    '    match stack with',
    '    | [] => break',
    '    | cur :: rest =>',
    '      stack := rest',
    '      match cur with',
    '      | .bvar idx =>',
    '        h1 := cmpMix64 (cmpMix64 h1 1) idx.toUInt64',
    '        h2 := cmpMix64 (cmpMix64 h2 11) (idx.toUInt64 + 1)',
    '      | .fvar id =>',
    '        let s := id.name.toString',
    '        h1 := cmpMixStr (cmpMix64 h1 2) s',
    '        h2 := cmpMixStr (cmpMix64 h2 12) s',
    '      | .mvar id =>',
    '        let s := id.name.toString',
    '        h1 := cmpMixStr (cmpMix64 h1 3) s',
    '        h2 := cmpMixStr (cmpMix64 h2 13) s',
    '      | .sort u =>',
    '        let s := toString u',
    '        h1 := cmpMixStr (cmpMix64 h1 4) s',
    '        h2 := cmpMixStr (cmpMix64 h2 14) s',
    '      | .const n us =>',
    '        let s := n.toString ++ "|" ++ toString us',
    '        h1 := cmpMixStr (cmpMix64 h1 5) s',
    '        h2 := cmpMixStr (cmpMix64 h2 15) s',
    '      | .app f a =>',
    '        h1 := cmpMix64 h1 6',
    '        h2 := cmpMix64 h2 16',
    '        stack := f :: a :: stack',
    '      | .lam _ ty body _ =>',
    '        h1 := cmpMix64 h1 7',
    '        h2 := cmpMix64 h2 17',
    '        stack := ty :: body :: stack',
    '      | .forallE _ ty body _ =>',
    '        h1 := cmpMix64 h1 8',
    '        h2 := cmpMix64 h2 18',
    '        stack := ty :: body :: stack',
    '      | .letE _ ty val body _ =>',
    '        h1 := cmpMix64 h1 9',
    '        h2 := cmpMix64 h2 19',
    '        stack := ty :: val :: body :: stack',
    '      | .lit (.natVal n) =>',
    '        let s := toString n',
    '        h1 := cmpMixStr (cmpMix64 h1 10) s',
    '        h2 := cmpMixStr (cmpMix64 h2 20) s',
    '      | .lit (.strVal s) =>',
    '        h1 := cmpMixStr (cmpMix64 h1 21) s',
    '        h2 := cmpMixStr (cmpMix64 h2 31) s',
    '      | .mdata _ b =>',
    '        stack := b :: stack',
    '      | .proj tn idx b =>',
    '        let s := tn.toString ++ "#" ++ toString idx',
    '        h1 := cmpMixStr (cmpMix64 h1 22) s',
    '        h2 := cmpMixStr (cmpMix64 h2 32) s',
    '        stack := b :: stack',
    '  return cmpHex64 h1 ++ cmpHex64 h2',
    '',
    'private def cmpPpExpr (e : Expr) : MetaM String := do',
    '  let fmt ← withOptions (fun o =>',
    '      o.setBool `pp.unicode.fun true',
    '       |>.setBool `pp.proofs false',
    '       |>.setBool `pp.all false',
    '       |>.setBool `pp.universes false) (ppExpr e)',
    '  return fmt.pretty 1000000',
    '',
    'private def cmpModName (env : Environment) (n : Name) : String :=',
    '  match env.getModuleIdxFor? n with',
    '  | some idx => (env.allImportedModuleNames.getD idx.toNat Name.anonymous).toString',
    '  | none => "<local>"',
    '',
    '#eval show MetaM Unit from do',
    '  let env ← getEnv',
    '  let names : List Name := [',
    leanNames,
    '  ]',
    '  -- Cache per-constant (digest, directTrackedDeps) so each Vibe.* def is hashed at most once.',
    '  let mut defCache : Std.HashMap Name (Option String × Array Name) := {}',
    '  for n in names do',
    '    let some info := env.find? n',
    '      | throwError m!"missing constant {n}"',
    '    let modName := cmpModName env n',
    '    let sigStr ← cmpPpExpr info.type',
    '    let ax ← Lean.collectAxioms n',
    '    let mut visited : Std.HashSet Name := {}',
    '    let mut queue : List Name := info.type.getUsedConstantsAsSet.toList',
    '    let mut theoremDefs : Array Name := #[]',
    '    while !queue.isEmpty do',
    '      match queue with',
    '      | [] => break',
    '      | c :: rest =>',
    '        queue := rest',
    '        if visited.contains c then continue',
    '        visited := visited.insert c',
    '        let cMod := cmpModName env c',
    '        if !cmpIsTrackedMod cMod then continue',
    '        let (fpOpt, deps) ← match defCache.get? c with',
    '          | some entry => pure entry',
    '          | none => do',
    '            let some cinfo := env.find? c | pure (none, #[])',
    '            let computed ← match cinfo with',
    '              | .defnInfo v => do',
    '                let tyAst := cmpHashExprIter v.type',
    '                let bodyAst := cmpHashExprIter v.value',
    '                let fp := cmpDigestStr s!"def|{cMod}|ty:ast:{tyAst}|:=|ast:{bodyAst}"',
    '                let mut dArr : Array Name := #[]',
    '                for d in v.type.getUsedConstantsAsSet.toList do dArr := dArr.push d',
    '                for d in v.value.getUsedConstantsAsSet.toList do dArr := dArr.push d',
    '                pure (some fp, dArr)',
    '              | .inductInfo v => do',
    '                let tyAst := cmpHashExprIter v.type',
    '                let mut ctorStrs : Array String := #[]',
    '                let mut dArr : Array Name := #[]',
    '                for d in v.type.getUsedConstantsAsSet.toList do dArr := dArr.push d',
    '                for cn in v.ctors do',
    '                  if let some (.ctorInfo ci) := env.find? cn then',
    '                    let ctyAst := cmpHashExprIter ci.type',
    '                    ctorStrs := ctorStrs.push s!"{cn}:ast:{ctyAst}"',
    '                    for d in ci.type.getUsedConstantsAsSet.toList do dArr := dArr.push d',
    '                let fp := cmpDigestStr s!"ind|{cMod}|ty:ast:{tyAst}|ctors:{String.intercalate ";" ctorStrs.toList}"',
    '                pure (some fp, dArr)',
    '              | .ctorInfo v => pure (none, #[v.induct])',
    '              | .recInfo v => pure (none, v.all.toArray)',
    '              | .opaqueInfo v => do',
    '                let tyAst := cmpHashExprIter v.type',
    '                let fp := cmpDigestStr s!"opaque|{cMod}|ty:ast:{tyAst}|ast:{cmpHashExprIter v.value}"',
    '                pure (some fp, v.type.getUsedConstantsAsSet.toList.toArray)',
    '              | .axiomInfo v => do',
    '                let tyAst := cmpHashExprIter v.type',
    '                let fp := cmpDigestStr s!"axiom|{cMod}|ty:ast:{tyAst}"',
    '                pure (some fp, v.type.getUsedConstantsAsSet.toList.toArray)',
    '              | _ => pure (none, #[])',
    '            defCache := defCache.insert c computed',
    '            if let some fp := computed.1 then',
    '              let defObj := Json.mkObj [',
    '                ("name", Json.str c.toString),',
    '                ("module", Json.str cMod),',
    '                ("hash", Json.str fp)',
    '              ]',
    '              IO.println s!"DEF_HASH_JSON:{defObj.compress}"',
    '            pure computed',
    '        if fpOpt.isSome then',
    '          theoremDefs := theoremDefs.push c',
    '        for d in deps do',
    '          if !visited.contains d then queue := d :: queue',
    '    let obj := Json.mkObj [',
    '      ("name", Json.str n.toString),',
    '      ("module", Json.str modName),',
    '      ("signature", Json.str sigStr),',
    '      ("axioms", Json.arr (ax.map (fun a => Json.str a.toString))),',
    '      ("defDeps", Json.arr (theoremDefs.map (fun d => Json.str d.toString)))',
    '    ]',
    '    IO.println s!"COMPARATOR_JSON:{obj.compress}"',
    '',
  ].join('\n')
}

function parseKernelComparatorOutput(
  stdout: string,
  stderr: string,
  exitStatus: number | null,
  spawnError: Error | undefined,
  sortedNames: readonly string[],
): {
  readonly passed: boolean
  readonly records: ComparatorTheorem[]
  readonly definitionHashes: Record<string, string>
  readonly errors: string[]
} {
  const errors: string[] = []
  if (spawnError) {
    return { passed: false, records: [], definitionHashes: {}, errors: [spawnError.message] }
  }
  if (exitStatus !== 0) {
    errors.push(`kernel comparator inspector exited with code ${exitStatus ?? 1}`)
    if (stderr.trim()) errors.push(stderr.trim())
    if (stdout.trim()) errors.push(stdout.trim().slice(0, 2000))
    return { passed: false, records: [], definitionHashes: {}, errors }
  }
  if (stderr.trim().length > 0) {
    errors.push(`kernel comparator inspector emitted stderr: ${stderr.trim()}`)
  }

  const defHashesRaw = new Map<string, string>()
  const rawRecords: Array<{
    readonly name: string
    readonly module: string
    readonly signature: string
    readonly axioms: readonly string[]
    readonly defDeps: readonly string[]
  }> = []

  const cmpPrefix = 'COMPARATOR_JSON:'
  const defPrefix = 'DEF_HASH_JSON:'
  const lines = stdout
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0)

  for (const line of lines) {
    if (line.startsWith(defPrefix)) {
      try {
        const parsed = JSON.parse(line.slice(defPrefix.length)) as {
          name?: unknown
          module?: unknown
          hash?: unknown
        }
        if (
          typeof parsed.name !== 'string' ||
          typeof parsed.module !== 'string' ||
          typeof parsed.hash !== 'string'
        ) {
          errors.push(`malformed DEF_HASH_JSON record: ${line.slice(0, 200)}`)
          continue
        }
        defHashesRaw.set(parsed.name, parsed.hash)
      } catch (err) {
        errors.push(`invalid DEF_HASH_JSON: ${err instanceof Error ? err.message : String(err)}`)
      }
      continue
    }

    if (!line.startsWith(cmpPrefix)) {
      errors.push(`unexpected comparator inspector stdout line: ${line.slice(0, 200)}`)
      continue
    }
    try {
      const parsed = JSON.parse(line.slice(cmpPrefix.length)) as {
        name?: unknown
        module?: unknown
        signature?: unknown
        axioms?: unknown
        defDeps?: unknown
      }
      if (
        typeof parsed.name !== 'string' ||
        typeof parsed.module !== 'string' ||
        typeof parsed.signature !== 'string' ||
        !Array.isArray(parsed.axioms) ||
        !parsed.axioms.every(a => typeof a === 'string') ||
        !Array.isArray(parsed.defDeps) ||
        !parsed.defDeps.every(d => typeof d === 'string')
      ) {
        errors.push(`malformed comparator JSON record: ${line.slice(0, 200)}`)
        continue
      }
      const sortedAxioms = [...(parsed.axioms as string[])].sort((a, b) => a.localeCompare(b))
      for (const ax of sortedAxioms) {
        if (!ALLOWED_AXIOMS.has(ax)) {
          errors.push(`disallowed kernel axiom \`${ax}\` in ${parsed.name}`)
        }
      }
      const sortedDeps = [...new Set(parsed.defDeps as string[])].sort((a, b) => a.localeCompare(b))
      rawRecords.push({
        name: parsed.name,
        module: parsed.module,
        signature: parsed.signature,
        axioms: sortedAxioms,
        defDeps: sortedDeps,
      })
    } catch (err) {
      errors.push(
        `invalid comparator JSON: ${err instanceof Error ? err.message : String(err)}`,
      )
    }
  }

  const definitionHashes: Record<string, string> = {}
  for (const key of [...defHashesRaw.keys()].sort((a, b) => a.localeCompare(b))) {
    definitionHashes[key] = defHashesRaw.get(key)!
  }

  const records: ComparatorTheorem[] = rawRecords.map(r => {
    const h = createHash('sha256')
    for (const dep of r.defDeps) {
      const dh = defHashesRaw.get(dep)
      if (!dh) {
        errors.push(`missing definition hash for referenced constant \`${dep}\` of ${r.name}`)
      }
      h.update(`${dep}=${dh ?? '<missing>'}\n`)
    }
    return {
      name: r.name,
      module: r.module,
      signature: r.signature,
      axioms: r.axioms,
      defBodyHash: h.digest('hex'),
    }
  })

  records.sort((a, b) => a.name.localeCompare(b.name))
  const seen = new Set(records.map(r => r.name))
  for (const name of sortedNames) {
    if (!seen.has(name)) {
      errors.push(`missing kernel comparator record for ${name}`)
    }
  }
  if (records.length !== sortedNames.length) {
    errors.push(
      `kernel comparator count mismatch: expected ${sortedNames.length}, extracted ${records.length}`,
    )
  }

  return { passed: errors.length === 0, records, definitionHashes, errors }
}

export function extractKernelComparator(
  lakeBin: string,
  leanBin: string,
  env: NodeJS.ProcessEnv,
  headlineDecls: readonly TheoremDecl[],
): {
  readonly passed: boolean
  readonly records: ComparatorTheorem[]
  readonly definitionHashes: Record<string, string>
  readonly errors: string[]
} {
  const sortedNames = [...headlineDecls].map(d => d.fullName).sort((a, b) => a.localeCompare(b))
  const inspectorSrc = buildKernelInspectorSource(['import Lean', 'import Vibe'], sortedNames)
  const scratchDir = join(root, 'tmp')
  mkdirSync(scratchDir, { recursive: true })
  const scratchPath = join(scratchDir, 'check-lean-kernel-comparator.lean')
  writeFileSync(scratchPath, inspectorSrc, 'utf8')

  const res = spawnSync(lakeBin, ['env', leanBin, scratchPath], {
    cwd: proofDir,
    encoding: 'utf8',
    env,
    maxBuffer: 128 * 1024 * 1024,
  })

  return parseKernelComparatorOutput(
    res.stdout ?? '',
    res.stderr ?? '',
    res.status,
    res.error,
    sortedNames,
  )
}

// Standalone scratch comparator extractor (used by negative-control mutant LM4 to test
// transitive `defBodyHash` / `definitionHashes` detection directly against Lean 4.35.0).
export function extractKernelComparatorOnSource(
  leanBin: string,
  env: NodeJS.ProcessEnv,
  leanBodySrc: string,
  theoremNames: readonly string[],
): {
  readonly passed: boolean
  readonly records: ComparatorTheorem[]
  readonly definitionHashes: Record<string, string>
  readonly errors: string[]
} {
  const sortedNames = [...theoremNames].sort((a, b) => a.localeCompare(b))
  const inspectorSrc = buildKernelInspectorSource(
    ['import Lean', '', leanBodySrc],
    sortedNames,
  )

  const res = spawnSync(leanBin, ['--stdin'], {
    cwd: proofDir,
    input: inspectorSrc,
    encoding: 'utf8',
    env,
    maxBuffer: 32 * 1024 * 1024,
  })

  return parseKernelComparatorOutput(
    res.stdout ?? '',
    res.stderr ?? '',
    res.status,
    res.error,
    sortedNames,
  )
}

export function verifyComparatorFreezeAgainst(
  toolchainSpec: string,
  frozen: ComparatorFreeze,
  liveRecords: readonly ComparatorTheorem[],
  liveDefinitionHashes: Readonly<Record<string, string>>,
): { readonly passed: boolean; readonly summary: string; readonly errors: string[] } {
  const errors: string[] = []

  if (
    !frozen ||
    typeof frozen.toolchain !== 'string' ||
    typeof frozen.theoremCount !== 'number' ||
    !Array.isArray(frozen.theorems) ||
    typeof frozen.definitionHashes !== 'object' ||
    frozen.definitionHashes === null
  ) {
    return {
      passed: false,
      summary: 'malformed comparator.json (missing definitionHashes or core schema)',
      errors: [
        'malformed schema in comparator.json (requires definitionHashes and per-theorem defBodyHash; run check:lean -- --update-freeze)',
      ],
    }
  }

  if (frozen.toolchain !== toolchainSpec) {
    errors.push(
      `comparator.json toolchain "${frozen.toolchain}" != expected "${toolchainSpec}"`,
    )
  }
  if (frozen.theoremCount !== frozen.theorems.length) {
    errors.push(
      `comparator.json theoremCount (${frozen.theoremCount}) != theorems.length (${frozen.theorems.length})`,
    )
  }

  const liveByName = new Map(liveRecords.map(r => [r.name, r] as const))
  const frozenByName = new Map<string, ComparatorTheorem>()

  for (const entry of frozen.theorems) {
    if (frozenByName.has(entry.name)) {
      errors.push(`duplicate frozen theorem in comparator.json: ${entry.name}`)
      continue
    }
    frozenByName.set(entry.name, entry)

    const live = liveByName.get(entry.name)
    if (!live) {
      errors.push(`frozen theorem missing from live Lean kernel: ${entry.name}`)
      continue
    }
    if (live.module !== entry.module) {
      errors.push(
        `module mismatch for ${entry.name}: frozen=${entry.module}, live=${live.module}`,
      )
    }
    if (live.signature !== entry.signature) {
      errors.push(`signature drift detected for ${entry.name}`)
    }
    if (typeof entry.defBodyHash !== 'string' || entry.defBodyHash.length === 0) {
      errors.push(`missing frozen defBodyHash for ${entry.name}`)
    } else if (live.defBodyHash !== entry.defBodyHash) {
      errors.push(
        `transitive definition-body drift (defBodyHash mismatch) for ${entry.name}: frozen=${entry.defBodyHash.slice(0, 16)}, live=${live.defBodyHash.slice(0, 16)}`,
      )
    }
    const frozenAxioms = [...entry.axioms].sort((a, b) => a.localeCompare(b))
    const liveAxioms = [...live.axioms].sort((a, b) => a.localeCompare(b))
    for (const ax of liveAxioms) {
      if (!ALLOWED_AXIOMS.has(ax)) {
        errors.push(`disallowed axiom \`${ax}\` in live kernel theorem ${entry.name}`)
      }
    }
    if (
      frozenAxioms.length !== liveAxioms.length ||
      frozenAxioms.some((ax, idx) => ax !== liveAxioms[idx])
    ) {
      errors.push(
        `axiom set drift for ${entry.name}: frozen=[${frozenAxioms.join(', ')}], live=[${liveAxioms.join(', ')}]`,
      )
    }
  }

  for (const live of liveRecords) {
    if (!frozenByName.has(live.name)) {
      errors.push(`unfrozen live headline theorem missing from comparator.json: ${live.name}`)
    }
  }

  const frozenDefs = frozen.definitionHashes
  for (const [defName, frozenHash] of Object.entries(frozenDefs)) {
    const liveHash = liveDefinitionHashes[defName]
    if (liveHash === undefined) {
      errors.push(`frozen referenced definition missing from live closure: ${defName}`)
    } else if (liveHash !== frozenHash) {
      errors.push(
        `silent definition-body change detected for \`${defName}\`: frozen=${frozenHash}, live=${liveHash}`,
      )
    }
  }
  for (const defName of Object.keys(liveDefinitionHashes)) {
    if (!(defName in frozenDefs)) {
      errors.push(`unfrozen referenced definition added to live closure: ${defName}`)
    }
  }

  const defCount = Object.keys(liveDefinitionHashes).length
  return {
    passed: errors.length === 0,
    summary: `${liveRecords.length}/${frozen.theorems.length} signatures, axioms & ${defCount} transitive definition hashes exact match`,
    errors,
  }
}

export function verifyComparatorFreeze(
  toolchainSpec: string,
  liveRecords: readonly ComparatorTheorem[],
  liveDefinitionHashes: Readonly<Record<string, string>>,
): { readonly passed: boolean; readonly summary: string; readonly errors: string[] } {
  if (!existsSync(comparatorPath)) {
    return {
      passed: false,
      summary: 'missing code/proof/comparator.json',
      errors: [
        `missing kernel freeze manifest ${comparatorPath} (run check:lean -- --update-freeze to generate it)`,
      ],
    }
  }

  let frozen: ComparatorFreeze
  try {
    frozen = JSON.parse(readFileSync(comparatorPath, 'utf8')) as ComparatorFreeze
  } catch (err) {
    return {
      passed: false,
      summary: 'unreadable comparator.json',
      errors: [
        `invalid JSON in ${comparatorPath}: ${err instanceof Error ? err.message : String(err)}`,
      ],
    }
  }

  return verifyComparatorFreezeAgainst(toolchainSpec, frozen, liveRecords, liveDefinitionHashes)
}

function main(): void {
  const noBuild = process.argv.includes('--no-build')
  const allowMissingLean = process.argv.includes('--allow-missing-lean')
  const updateFreeze = process.argv.includes('--update-freeze')
  const failures: string[] = []

  if (updateFreeze && (noBuild || allowMissingLean)) {
    console.error('  FAIL  --update-freeze requires live Lean 4.35.0 kernel build (cannot combine with --no-build or --allow-missing-lean)')
    process.exit(1)
  }

  for (const [label, filePath] of [
    ['Vibe.lean', leanFile],
    ['Statements.lean', statementsPath],
    ['lakefile.toml', lakefilePath],
    ['lean-toolchain', toolchainPath],
  ] as const) {
    if (!existsSync(filePath)) {
      failures.push(`missing required file: ${label} (${filePath})`)
    }
  }

  if (failures.length > 0) {
    for (const f of failures) {
      console.error(`  FAIL  ${f}`)
    }
    process.exit(1)
  }

  let toolchainSpec = ''
  try {
    toolchainSpec = readFileSync(toolchainPath, 'utf8').trim()
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error(`  FAIL  cannot read code/proof/lean-toolchain (${toolchainPath}): ${message}`)
    process.exit(1)
  }
  const lakefileSrc = readFileSync(lakefilePath, 'utf8')

  const vibeSubdir = join(proofDir, 'Vibe')
  const leanFiles: Array<{ readonly label: string; readonly path: string }> = [
    { label: 'Vibe.lean', path: leanFile },
    { label: 'Statements.lean', path: statementsPath },
  ]
  let quarantinedFileCount = 0
  const collectLeanFiles = (dirPath: string, relPrefix: string): void => {
    for (const entry of readdirSync(dirPath).sort()) {
      const fullPath = join(dirPath, entry)
      const relLabel = `${relPrefix}/${entry}`
      const st = statSync(fullPath)
      if (st.isDirectory()) {
        collectLeanFiles(fullPath, relLabel)
      } else if (entry.endsWith('.lean')) {
        const modName = relLabel.slice(0, -5).split('/').join('.')
        if (QUARANTINED_LEGACY_MODULES.has(modName)) {
          quarantinedFileCount++
        } else {
          leanFiles.push({ label: relLabel, path: fullPath })
        }
      }
    }
  }
  if (existsSync(vibeSubdir)) {
    collectLeanFiles(vibeSubdir, 'Vibe')
  }

  const hasSubmodules = leanFiles.length > 2
  const allDecls: TheoremDecl[] = []
  let statementsCodeOnly = ''
  let totalAuditedClassicalUses = 0
  const perFileStats: Array<{
    readonly label: string
    readonly headline: number
    readonly exportedHelper: number
    readonly privateHelper: number
  }> = []

  for (const lf of leanFiles) {
    const src = readFileSync(lf.path, 'utf8')
    const requireRoot =
      lf.label !== 'Vibe.lean' && lf.label !== 'Statements.lean' ? true : !hasSubmodules
    const scan = scanLeanFile(lf.label, src, requireRoot)
    failures.push(...scan.errors)
    // Gate A: Quarantine isolation — zero active modules (Vibe.lean, Statements.lean, Vibe/**) may import any quarantined_legacy module.
    failures.push(...verifyNoQuarantinedImports(lf.label, scan.codeOnly))
    // Gate B: Boundary scope contract — every effective_bridge / frontier_boundary module must declare Scope: and Does not prove:.
    if (lf.label.startsWith('Vibe/') && lf.label.endsWith('.lean')) {
      const modName = lf.label.slice(0, -5).split('/').join('.')
      const layer = classifyModuleLayer(modName)
      failures.push(...verifyBoundaryScopeContract(lf.label, src, layer))
    }
    totalAuditedClassicalUses += scan.auditedClassicalUses
    if (lf.label === 'Statements.lean') {
      statementsCodeOnly = scan.codeOnly
      if (scan.decls.length > 0) {
        failures.push(
          `Statements.lean must be a pure manifest with 0 theorem declarations (found ${scan.decls.length})`,
        )
      }
    } else {
      allDecls.push(...scan.decls)
    }
    perFileStats.push({
      label: lf.label,
      headline: scan.decls.filter(d => d.kind === 'headline').length,
      exportedHelper: scan.decls.filter(d => d.kind === 'exported_helper').length,
      privateHelper: scan.decls.filter(d => d.kind === 'private_helper').length,
    })
  }

  const headlineDecls = allDecls.filter(d => d.kind === 'headline')
  const exportedHelperDecls = allDecls.filter(d => d.kind === 'exported_helper')
  const privateHelperDecls = allDecls.filter(d => d.kind === 'private_helper')
  const publicDecls = [...headlineDecls, ...exportedHelperDecls]

  const headlineNames = new Set(headlineDecls.map(d => d.shortName))
  const missingTheorems = REQUIRED_THEOREMS.filter(name => !headlineNames.has(name))
  const statementsErrors = verifyStatementsManifest(statementsCodeOnly, headlineDecls)

  if (toolchainSpec !== EXPECTED_LEAN_TOOLCHAIN) {
    failures.push(
      `code/proof/lean-toolchain specifies "${toolchainSpec}", expected "${EXPECTED_LEAN_TOOLCHAIN}"`,
    )
  }
  if (!lakefileSrc.includes('name = "Vibe"')) {
    failures.push('lakefile.toml missing `name = "Vibe"` lean_lib target')
  }
  if (!lakefileSrc.includes('name = "Statements"')) {
    failures.push('lakefile.toml missing `name = "Statements"` lean_lib target')
  }
  if (headlineDecls.length < MIN_HEADLINE_THEOREM_COUNT) {
    failures.push(
      `headline theorem count ${headlineDecls.length} is below required minimum ${MIN_HEADLINE_THEOREM_COUNT}`,
    )
  }
  if (missingTheorems.length > 0) {
    failures.push(`missing required headline theorems: ${missingTheorems.join(', ')}`)
  }
  failures.push(...statementsErrors)

  console.log(
    `check:lean  structural audit: ${leanFiles.length} active files (${quarantinedFileCount}/${QUARANTINED_LEGACY_MODULES.size} quarantined_legacy on disk, excluded), substantiveTheorems=${headlineDecls.length} (publicTotal=${publicDecls.length}, exportedHelpers=${exportedHelperDecls.length}), privateHelpers=${privateHelperDecls.length}, 0 sorry, 0 admit, 0 sorryAx, 0 axiom, 0 opaque, 0 native_decide, 0 unsafe, 0 implemented_by, 0 import Mathlib, 0 open Classical, 0 headline tautologies, 0 vacuous Prop-struct witnesses, 0 quarantined imports, 0 boundary scope violations, 0 overclaimed headlines, auditedClassicalUses=${totalAuditedClassicalUses} (${AUDITED_CLASSICAL_ALLOWLIST.size} allowlisted files), toolchain=${toolchainSpec}`,
  )
  for (const s of perFileStats) {
    console.log(
      `check:lean    ${s.label.padEnd(32)} headline=${String(s.headline).padStart(2)}  exportedHelpers=${String(s.exportedHelper).padStart(2)}  privateHelpers=${String(s.privateHelper).padStart(3)}`,
    )
  }

  // the TypeScript-to-Lean link: every Generated/ file equals a fresh export and has its bridge theorems
  const link = checkLeanLink({ requiredTheorems: REQUIRED_THEOREMS })

  for (const line of link.lines) {
    console.log(`check:lean  ${line}`)
  }

  failures.push(...link.failures)

  if (failures.length > 0) {
    for (const f of failures) {
      console.error(`  FAIL  ${f}`)
    }
    process.exit(1)
  }

  const localToolchain = findLocalLeanToolchain(toolchainSpec)

  if (noBuild) {
    console.log(
      'check:lean  SKIPPED KERNEL BUILD (--no-build): lake build, #print axioms, and comparator.json freeze did not run',
    )
  } else if (localToolchain.lakeBin && localToolchain.leanBin && localToolchain.matchedDir) {
    console.log(
      `check:lean  local Lean 4 toolchain found (${localToolchain.matchedDir}): running lake build`,
    )
    const binDir = dirname(localToolchain.lakeBin)
    const pathSep = process.platform === 'win32' ? ';' : ':'
    const env: NodeJS.ProcessEnv = {
      ...process.env,
      PATH: `${binDir}${pathSep}${process.env.PATH ?? ''}`,
    }

    const build = spawnSync(localToolchain.lakeBin, ['build'], {
      cwd: proofDir,
      encoding: 'utf8',
      env,
      maxBuffer: 64 * 1024 * 1024,
    })

    const combinedBuildOut = `${build.stdout ?? ''}\n${build.stderr ?? ''}`.trim()
    if (build.error) {
      console.error(`  FAIL  lake build error: ${build.error.message}`)
      process.exit(1)
    }
    if (combinedBuildOut.length > 0) {
      console.log(combinedBuildOut)
    }
    if (build.status !== 0) {
      console.error(`  FAIL  lake build exited with code ${build.status ?? 1}`)
      process.exit(build.status ?? 1)
    }
    if (/\bwarning:/i.test(combinedBuildOut)) {
      console.error('  FAIL  lake build emitted Lean warnings')
      process.exit(1)
    }

    console.log('check:lean  Lean 4 kernel build PASS (lake build exited 0, 0 warnings)')

    const axiomAudit = auditPrintAxioms(
      localToolchain.lakeBin,
      localToolchain.leanBin,
      env,
      publicDecls,
    )
    if (!axiomAudit.passed) {
      for (const e of axiomAudit.errors) {
        console.error(`  FAIL  ${e}`)
      }
      process.exit(1)
    }
    console.log(`check:lean  #print axioms PASS (${axiomAudit.summary})`)

    const liveComparator = extractKernelComparator(
      localToolchain.lakeBin,
      localToolchain.leanBin,
      env,
      headlineDecls,
    )
    if (!liveComparator.passed) {
      for (const e of liveComparator.errors) {
        console.error(`  FAIL  ${e}`)
      }
      process.exit(1)
    }

    if (updateFreeze) {
      const payload: ComparatorFreeze = {
        toolchain: toolchainSpec,
        theoremCount: liveComparator.records.length,
        allowedAxioms: [...ALLOWED_AXIOMS].sort((a, b) => a.localeCompare(b)),
        definitionCount: Object.keys(liveComparator.definitionHashes).length,
        definitionHashes: liveComparator.definitionHashes,
        theorems: liveComparator.records,
      }
      writeFileSync(comparatorPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
      console.log(
        `check:lean  comparator.json UPDATED (${payload.theoremCount} headline theorems + ${payload.definitionCount} transitive definitions frozen -> ${comparatorPath})`,
      )
    } else {
      const freezeCheck = verifyComparatorFreeze(
        toolchainSpec,
        liveComparator.records,
        liveComparator.definitionHashes,
      )
      if (!freezeCheck.passed) {
        for (const e of freezeCheck.errors) {
          console.error(`  FAIL  ${e}`)
        }
        process.exit(1)
      }
      console.log(`check:lean  comparator.json freeze PASS (${freezeCheck.summary})`)
    }
  } else {
    const reason = localToolchain.accessError
      ? `toolchains directory unreadable or mismatched (${localToolchain.accessError})`
      : `no extracted Lean 4 toolchain matching ${toolchainSpec} under ${localToolchain.toolchainsDir}`
    if (allowMissingLean) {
      console.log(
        `check:lean  SKIPPED KERNEL BUILD (--allow-missing-lean): ${reason}`,
      )
    } else {
      console.error(
        `  FAIL  local Lean 4 toolchain (${toolchainSpec}) unavailable: ${reason}`,
      )
      console.error(
        '  FAIL  refusing to pass check:lean without running `lake build`, `#print axioms`, and `comparator.json` freeze (pass --no-build or --allow-missing-lean to skip kernel verification explicitly)',
      )
      process.exit(1)
    }
  }

  // Verify the machine-checked assumption & epistemic layer dependency DAG (`code/proof/assumption-dag.json`)
  if (noBuild) {
    console.log(
      'check:lean  SKIPPED ASSUMPTION DAG FREEZE (--no-build): comparator.json freeze not updated in --no-build mode',
    )
  } else {
    try {
      checkAssumptionDag({ commit: updateFreeze })
    } catch (err) {
      console.error(`  FAIL  ${err instanceof Error ? err.message : String(err)}`)
      process.exit(1)
    }
  }

  // Run E-FND-0185's exact zero-float BigInt algebraic proof-certificate suite (T1..T6)
  const started = Date.now()
  const cert = runInfiniteTimeProofs()
  const elapsedSec = ((Date.now() - started) / 1000).toFixed(3)
  const bigIntPassed =
    cert.theorem1.passed &&
    cert.theorem2.passed &&
    cert.theorem3.passed &&
    cert.theorem4.passed &&
    cert.theorem5.passed &&
    cert.theorem6.passed

  if (!bigIntPassed) {
    console.error('  FAIL  E-FND-0185 BigInt proof-certificate suite failed')
    console.error(
      JSON.stringify(
        {
          theorem1: cert.theorem1.passed,
          theorem2: cert.theorem2.passed,
          theorem3: cert.theorem3.passed,
          theorem4: cert.theorem4.passed,
          theorem5: cert.theorem5.passed,
          theorem6: cert.theorem6.passed,
        },
        null,
        2,
      ),
    )
    process.exit(1)
  }

  console.log(
    `check:lean  E-FND-0185 exact BigInt certificates PASS (T1..T6 all true, ${elapsedSec}s)`,
  )
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main()
}
