import Vibe

/-!
# Vibe Theory: Frozen Headline Theorem Manifest (`Statements.lean`)

Referee-auditable manifest referencing all `1,503` public headline theorems exported by the
`Vibe` Lean `4.35.0` + Mathlib `v4.35.0` formal proof suite across all theorem-bearing library modules.

Compiling this file (`lake build Statements`) verifies inside the Lean `4.35.0` kernel that
every listed headline theorem identifier is publicly exported by `Vibe` and inhabits `Prop`,
paired with the fail-closed `code/proof/comparator.json` kernel signature & axiom freeze
enforced by `task/check-lean.ts`.
-/

set_option autoImplicit false

private def checkHeadline {P : Prop} (_ : P) : Unit := ()

/-- `Vibe.Tone` (5 headline theorems). -/
private def manifest_Tone : List Unit := [
  checkHeadline (@Vibe.conjDock_involutive),
  checkHeadline (@Vibe.conjDock_fixes_v1),
  checkHeadline (@Vibe.dockCharge_v1),
  checkHeadline (@Vibe.dockCharge_conj),
  checkHeadline (@Vibe.dockCharge_bounded)
]

/-- `Vibe.Algebra` (4 headline theorems). -/
private def manifest_Algebra : List Unit := [
  checkHeadline (@Vibe.Ninth.zeta18_pow18_eq_one),
  checkHeadline (@Vibe.Ninth.zeta18_unit_left),
  checkHeadline (@Vibe.Ninth.gapSqZeta18_ne_zero),
  checkHeadline (@Vibe.Ninth.gapSqZeta18_minpoly)
]

/-- `Vibe.Rule` (29 headline theorems). -/
private def manifest_Rule : List Unit := [
  checkHeadline (@Vibe.thm1_v1_eternal_stationarity),
  checkHeadline (@Vibe.thm1_light_cone_empty_outside),
  checkHeadline (@Vibe.thm2_coin_unitary_left),
  checkHeadline (@Vibe.thm2_coin_unitary_right),
  checkHeadline (@Vibe.thm2_halfCoin_sq_eq_coin),
  checkHeadline (@Vibe.thm2_halfCoin_unitary_left),
  checkHeadline (@Vibe.thm2_halfCoin_unitary_right),
  checkHeadline (@Vibe.thm2_fg_matrix_unitary),
  checkHeadline (@Vibe.thm2_odd_value_phase_unit),
  checkHeadline (@Vibe.thm2_mpair_zeta18_unitary_diag),
  checkHeadline (@Vibe.thm2_mpair_zeta18_unitary_off),
  checkHeadline (@Vibe.thm3_M_unitary_left),
  checkHeadline (@Vibe.thm3_M_unitary_right),
  checkHeadline (@Vibe.thm3_M_det_eq_four),
  checkHeadline (@Vibe.thm3_M_trace_eq_one),
  checkHeadline (@Vibe.thm3_M_cayley_hamilton),
  checkHeadline (@Vibe.thm3_M_pow_recurrence),
  checkHeadline (@Vibe.thm3_trace_M_pow),
  checkHeadline (@Vibe.thm3_traceSeq_odd),
  checkHeadline (@Vibe.thm3_W_infinite_order_su2),
  checkHeadline (@Vibe.thm3_W_infinite_order_psu2),
  checkHeadline (@Vibe.thm3_noncommuting_conjugate),
  checkHeadline (@Vibe.thm3_not_in_pin2),
  checkHeadline (@Vibe.thm3_commutator_frob_norm_sq),
  checkHeadline (@Vibe.thm4_mpair12_comp),
  checkHeadline (@Vibe.thm4_mpair12_unitary_left),
  checkHeadline (@Vibe.thm4_mpair12_unitary_right),
  checkHeadline (@Vibe.thm4_mpair12_swave_iter),
  checkHeadline (@Vibe.thm4_mpair12_transverse_iter)
]

/-- `Vibe.Geometry` (14 headline theorems). -/
private def manifest_Geometry : List Unit := [
  checkHeadline (@Vibe.thm5_shell_exp_lower_bound),
  checkHeadline (@Vibe.thm5_resistance_exp_lower_bound),
  checkHeadline (@Vibe.thm5_resistance_strictly_increasing),
  checkHeadline (@Vibe.thm5_resistance_unbounded),
  checkHeadline (@Vibe.thm5_cusp_lateral_cumulative),
  checkHeadline (@Vibe.thm5_cusp_lateral_lt_shell),
  checkHeadline (@Vibe.thm6_rayleigh_scale_invariance),
  checkHeadline (@Vibe.thm6_strictly_subluminal),
  checkHeadline (@Vibe.thm_d4_root_system),
  checkHeadline (@Vibe.thm_d4_rank4_so4_isotropy),
  checkHeadline (@Vibe.thm_z4_fails_rank4_isotropy),
  checkHeadline (@Vibe.thm_d4_triangular_plaquette_geometry),
  checkHeadline (@Vibe.thm_d4_no_straddling_triangles),
  checkHeadline (@Vibe.thm_d4_triangle_halfspace_decomposition)
]

/-- `Vibe.Gauge` (27 headline theorems). -/
private def manifest_Gauge : List Unit := [
  checkHeadline (@Vibe.thm7_charge_quantization),
  checkHeadline (@Vibe.thm7_anomaly_grav_u1),
  checkHeadline (@Vibe.thm7_anomaly_u1_cubic),
  checkHeadline (@Vibe.thm7_anomaly_su2_u1),
  checkHeadline (@Vibe.thm7_anomaly_su3_u1),
  checkHeadline (@Vibe.thm7_anomaly_su3_cubic),
  checkHeadline (@Vibe.thm7_witten_su2_even_all_gens),
  checkHeadline (@Vibe.thm7_weinberg_gut_three_eighths),
  checkHeadline (@Vibe.thm8_koide_two_thirds_iff_f4_root_ratio),
  checkHeadline (@Vibe.thm8_warp_koide_exact_identity),
  checkHeadline (@Vibe.thm8_warp_koide_ge_two_thirds),
  checkHeadline (@Vibe.thm8_warp_koide_eq_iff_uniform),
  checkHeadline (@Vibe.thm9_photon_exact_zero_mode),
  checkHeadline (@Vibe.thm9_z_boson_eigenmode),
  checkHeadline (@Vibe.thm9_custodial_rho_eq_one),
  checkHeadline (@Vibe.thm10_ps16_matches_spin10),
  checkHeadline (@Vibe.thm10_ps_trace_bl_zero),
  checkHeadline (@Vibe.thm10_ps_trace_t3L_sq),
  checkHeadline (@Vibe.thm10_ps_trace_t3R_sq),
  checkHeadline (@Vibe.thm10_ps_trace_bl_sq),
  checkHeadline (@Vibe.thm10_ps_trace_bl_t3R_orthogonal),
  checkHeadline (@Vibe.thm10_ps_trace_y_sq),
  checkHeadline (@Vibe.thm10_ps_matching_weights_from_traces),
  checkHeadline (@Vibe.thm10_dyadic_pow2_mod3),
  checkHeadline (@Vibe.thm11_matter_parity_all_16_fermions_odd),
  checkHeadline (@Vibe.thm11_matter_parity_preserved_by_126H),
  checkHeadline (@Vibe.thm13_axion_e_over_n_eight_thirds)
]

/-- `Vibe.Limits` (15 headline theorems). -/
private def manifest_Limits : List Unit := [
  checkHeadline (@Vibe.thm14_z3_transfer_vacuum_eigenmode),
  checkHeadline (@Vibe.thm14_z3_transfer_excited_eigenmode),
  checkHeadline (@Vibe.thm14_z3_transfer_mass_gap_all_time),
  checkHeadline (@Vibe.thm14_z3_transfer_exp_suppression),
  checkHeadline (@Vibe.thm15_zn_pq_min_operator_dim),
  checkHeadline (@Vibe.thm15_z36_pq_dim_ge_18),
  checkHeadline (@Vibe.thm15_z36_pq_dim_ge_36),
  checkHeadline (@Vibe.thm15_mat2eis_dag_mul),
  checkHeadline (@Vibe.thm15_mat2eis_unitary_comp),
  checkHeadline (@Vibe.thm15_gateM_pow_unitary_all_lengths),
  checkHeadline (@Vibe.thm15_gateM2_unitary_left),
  checkHeadline (@Vibe.thm15_gateM2_pow_unitary_all_lengths),
  checkHeadline (@Vibe.thm15_eisWord_unitary_all_words),
  checkHeadline (@Vibe.thm16_gram_btb_positivity),
  checkHeadline (@Vibe.thm16_weighted_gram_positivity)
]

/-- `Vibe.SchurGap` (15 headline theorems). -/
private def manifest_SchurGap : List Unit := [
  checkHeadline (@Vibe.thm_schur_hermite_identity),
  checkHeadline (@Vibe.thm_schur_hermite_nonneg),
  checkHeadline (@Vibe.thm_schur_hermite_qpos),
  checkHeadline (@Vibe.thm_schur_antipodal_pair_identity),
  checkHeadline (@Vibe.thm_d4_root_lines_partition),
  checkHeadline (@Vibe.thm_d4_exact_moments),
  checkHeadline (@Vibe.thm_schur3_nonneg),
  checkHeadline (@Vibe.thm_schur4_simplex_nonneg),
  checkHeadline (@Vibe.thm_d4_moment3_le_9_S3),
  checkHeadline (@Vibe.thm_schur_majorant_bound_13_over_21),
  checkHeadline (@Vibe.thm_busemann_schur_global_bound),
  checkHeadline (@Vibe.thm_busemann_schur_sharp_at_d4_root),
  checkHeadline (@Vibe.thm_busemann_schur_cusp_axis_7_over_15),
  checkHeadline (@Vibe.thm_busemann_spectral_gap_8_over_21),
  checkHeadline (@Vibe.thm_col_resistance_code_bridge)
]

/-- `Vibe.Uniqueness4D` (17 headline theorems). -/
private def manifest_Uniqueness4D : List Unit := [
  checkHeadline (@Vibe.ZSqrt5.isPos_neg_exclusive),
  checkHeadline (@Vibe.thm_classify_spherical3),
  checkHeadline (@Vibe.thm_classify_spherical4),
  checkHeadline (@Vibe.thm_classify_euclidean4_unique),
  checkHeadline (@Vibe.thm_coxeter_classify_compact_4d),
  checkHeadline (@Vibe.thm_coxeter_classify_paracompact_4d),
  checkHeadline (@Vibe.thm_coxeter_classify_euclidean_4d),
  checkHeadline (@Vibe.thm_coxeter_classify_spherical5),
  checkHeadline (@Vibe.thm_coxeter_complete_finite_covolume_4d),
  checkHeadline (@Vibe.thm_coxeter_4d_counts),
  checkHeadline (@Vibe.thm_cell16_fails_rank4_isotropy),
  checkHeadline (@Vibe.thm_self_dual_regular_4polytopes),
  checkHeadline (@Vibe.thm_uniqueness_4d_flat_cusp_finite_covolume),
  checkHeadline (@Vibe.thm_uniqueness_4d_flat_cusp_and_self_dual_all_nat),
  checkHeadline (@Vibe.thm_uniqueness_4d_flat_cusp_and_finite_cell_all_nat),
  checkHeadline (@Vibe.thm_uniqueness_4d_all_four_invariants),
  checkHeadline (@Vibe.thm_uniqueness_4d_negative_controls)
]

/-- `Vibe.CoxeterTransport` (15 headline theorems). -/
private def manifest_CoxeterTransport : List Unit := [
  checkHeadline (@Vibe.thm_coxeter_gram_and_center),
  checkHeadline (@Vibe.thm_central_inversion_properties),
  checkHeadline (@Vibe.thm_orth_group_mul),
  checkHeadline (@Vibe.thm_reflection_involution),
  checkHeadline (@Vibe.thm_reflection_preserves_twiceGram),
  checkHeadline (@Vibe.thm_conj_reflection),
  checkHeadline (@Vibe.thm_24_facets_geometry),
  checkHeadline (@Vibe.thm_24_facet_dirs_isomorphic_to_d4),
  checkHeadline (@Vibe.thm_coxeter_transport_preserves_lorentz),
  checkHeadline (@Vibe.thm_coxeter_transport_det_neg_one),
  checkHeadline (@Vibe.thm_coxeter_transport_antipodal_inverse),
  checkHeadline (@Vibe.thm_coxeter_word_lorentz_and_inverse),
  checkHeadline (@Vibe.thm_honeycomb_stream_antipodal_reversal),
  checkHeadline (@Vibe.thm_cusp_dock0_split_and_ratio),
  checkHeadline (@Vibe.thm_palindromic_beat_T_CP_CPT)
]

/-- `Vibe.Fock.{Ring,State,Gates,Beat}` via `Vibe.FockBeat` (18 headline theorems). -/
private def manifest_FockBeat : List Unit := [
  checkHeadline (@Vibe.thm_fock_ring_and_gate_identities),
  checkHeadline (@Vibe.thm_fock_inner_support_indep),
  checkHeadline (@Vibe.thm_fock_inner_sesquilinear),
  checkHeadline (@Vibe.thm_fock_elementary_unitaries),
  checkHeadline (@Vibe.thm_fock_unitary_iter_all_time),
  checkHeadline (@Vibe.thm_fock_coxeter_parity_equivariance),
  checkHeadline (@Vibe.thm_fock_honeycomb_config_symmetries),
  checkHeadline (@Vibe.thm_fock_scale2_K_MPair_comm),
  checkHeadline (@Vibe.thm_fock_scale2_K_MMeet_comm),
  checkHeadline (@Vibe.thm_fock_scale2_MPair_MMeet_comm),
  checkHeadline (@Vibe.thm_fock_scale2_core_unitary_and_comm),
  checkHeadline (@Vibe.thm_fock_beat_unitary_all_time),
  checkHeadline (@Vibe.thm_fock_sym_beat_unitary_all_time),
  checkHeadline (@Vibe.thm_fock_v1_quantum_stationarity),
  checkHeadline (@Vibe.thm_fock_charge_conservation_all_time),
  checkHeadline (@Vibe.thm_fock_lieb_robinson_light_cone),
  checkHeadline (@Vibe.thm_fock_beat_T_CP_CPT),
  checkHeadline (@Vibe.thm_fock_chiral_witness_C_P_violation)
]

/-- `Vibe.Chirality` (17 headline theorems). -/
private def manifest_Chirality : List Unit := [
  checkHeadline (@Vibe.thm_f4_simple_reflections_orthogonal_and_det),
  checkHeadline (@Vibe.thm_f4_coxeter_relations),
  checkHeadline (@Vibe.thm_wf4_action_orthogonal_and_bijective),
  checkHeadline (@Vibe.thm_wf4_semidirect_order_1152),
  checkHeadline (@Vibe.thm_wf4_generated_by_simples_and_proper_gens),
  checkHeadline (@Vibe.thm_wf4_det4_transformation),
  checkHeadline (@Vibe.thm_f4_24_reflection_hyperplanes),
  checkHeadline (@Vibe.thm_k3_pointwise_improper_stabilizer),
  checkHeadline (@Vibe.thm_achiral_k1),
  checkHeadline (@Vibe.thm_achiral_k2),
  checkHeadline (@Vibe.thm_achiral_k3),
  checkHeadline (@Vibe.thm_chiOddPoly_transformation_laws),
  checkHeadline (@Vibe.thm_chiOddPoly_vanishes_k_le_3),
  checkHeadline (@Vibe.thm_k4_chiral_witnesses_sharp),
  checkHeadline (@Vibe.thm_individual_C_and_P_broken_CP_exact),
  checkHeadline (@Vibe.thm_abstract_canonical_orbit_sign_law),
  checkHeadline (@Vibe.thm_phiOdd_phase_unit_and_covariance)
]

/-- `Vibe.CuspGrowth` (17 headline theorems). -/
private def manifest_CuspGrowth : List Unit := [
  checkHeadline (@Vibe.thm_facet_gram_right_angled),
  checkHeadline (@Vibe.thm_orthogonal_reflections_commute),
  checkHeadline (@Vibe.thm_cusp_layer_stabilizer_exact),
  checkHeadline (@Vibe.thm_wall_hyperplane_exact),
  checkHeadline (@Vibe.thm_direct_o41_ball_shells_0_1_2),
  checkHeadline (@Vibe.thm_24cell_clique_fvector),
  checkHeadline (@Vibe.thm_24cell_foata_matrix_uniform),
  checkHeadline (@Vibe.thm_foata_exact_initial_values),
  checkHeadline (@Vibe.thm_foata_cubic_recurrence),
  checkHeadline (@Vibe.thm_wall_cusp_eq_cuspLateralLinks),
  checkHeadline (@Vibe.thm_cusp_growth_ge_18),
  checkHeadline (@Vibe.thm_cusp_and_ball_growth_rate_bounds),
  checkHeadline (@Vibe.thm_unconditional_cusp_shell_exp),
  checkHeadline (@Vibe.thm_unconditional_resistance_exp),
  checkHeadline (@Vibe.thm_unconditional_resistance_unbounded),
  checkHeadline (@Vibe.thm_unconditional_wall_lt_cusp_shell),
  checkHeadline (@Vibe.thm_unconditional_cusp_strictly_subluminal)
]

/-- `Vibe.Quantum` (15 headline theorems). -/
private def manifest_Quantum : List Unit := [
  checkHeadline (@Vibe.thm_qtm_halfCoin_det_and_sq),
  checkHeadline (@Vibe.thm_qtm_zeta6_braiding_and_strang),
  checkHeadline (@Vibe.thm_qtm_mMeetDiff_unitary_and_order3),
  checkHeadline (@Vibe.thm_qtm_mMeetDiff_weights_and_eigenmodes),
  checkHeadline (@Vibe.thm_qtm_two_inert_mod9),
  checkHeadline (@Vibe.thm_qtm_no_eis_normSq_eq_two),
  checkHeadline (@Vibe.thm_qtm_0204_splitter_layers_unitary),
  checkHeadline (@Vibe.thm_qtm_0204_splitter_composite_unitary),
  checkHeadline (@Vibe.thm_qtm_0204_splitter_balanced_ports),
  checkHeadline (@Vibe.thm_qtm_0204_mach_zehnder_recombination),
  checkHeadline (@Vibe.thm_qtm_0205_psi2_schmidt_and_z6x6_envariance),
  checkHeadline (@Vibe.thm_qtm_0205_fine_graining_to_psi4),
  checkHeadline (@Vibe.thm_qtm_0205_s4_envariance_general),
  checkHeadline (@Vibe.thm_qtm_0205_s4_all_24_permutations),
  checkHeadline (@Vibe.thm_qtm_0205_reduced_density_matrix_scalar)
]

/-- `Vibe.BreakthroughAlgebra` (21 headline theorems). -/
private def manifest_BreakthroughAlgebra : List Unit := [
  checkHeadline (@Vibe.thm_bt2_cell24_triangles_and_gram),
  checkHeadline (@Vibe.thm_bt2_a24_plus_4I_pos_semidef),
  checkHeadline (@Vibe.thm_bt2_a24_min_eigenvector_neg4),
  checkHeadline (@Vibe.thm_bt2_plaquette_tilted_hessian_sos),
  checkHeadline (@Vibe.thm_bt2_combes_thomas_cubic_majorant),
  checkHeadline (@Vibe.thm_bt2_combes_thomas_mass_gap_margin),
  checkHeadline (@Vibe.thm_bt2_d4_z4_bivector_ratio_two),
  checkHeadline (@Vibe.thm_bt3_catalyst_L7_trace_and_unitarity),
  checkHeadline (@Vibe.thm_bt3_catalyst_L7_infinite_order),
  checkHeadline (@Vibe.thm_bt3_eisenstein_molecule_exact),
  checkHeadline (@Vibe.thm_bt3_dfs_S12_S23_dense_su2),
  checkHeadline (@Vibe.thm_bt3_dfs_6spin_casimir_sector_and_su9_dims),
  checkHeadline (@Vibe.thm_bt4a_cayley_14_terms_and_closed_form),
  checkHeadline (@Vibe.thm_bt4a_smg_ground_state_and_frustration_free),
  checkHeadline (@Vibe.thm_bt4a_smg_minpoly_and_spectrum_multiplicities),
  checkHeadline (@Vibe.thm_bt4a_smg_sos_positivity_and_unique_ground_state),
  checkHeadline (@Vibe.thm_bt4a_smg_zero_bilinear_contamination_and_condensate),
  checkHeadline (@Vibe.thm_bt4b_nelson_barr_4x4_symbolic),
  checkHeadline (@Vibe.thm_bt4b_nelson_barr_5x5_symbolic),
  checkHeadline (@Vibe.thm_bt4b_nelson_barr_concrete_witnesses),
  checkHeadline (@Vibe.thm_bt4b_nelson_barr_cp_broken_jarlskog_witness)
]

/-- `Vibe.Countermodels` (14 headline theorems). -/
private def manifest_Countermodels : List Unit := [
  checkHeadline (@Vibe.thm_cm_general_stabilizer_preservation),
  checkHeadline (@Vibe.thm_cm_two_site_symmetric_beat_fixes_zero),
  checkHeadline (@Vibe.thm_cm_symmetric_totality_orbit_invariant),
  checkHeadline (@Vibe.thm_cm_two_zeros_separation),
  checkHeadline (@Vibe.thm_cm_central_trinomial_counts),
  checkHeadline (@Vibe.thm_cm_two_site_rule_census),
  checkHeadline (@Vibe.thm_cm_countermodel_singleton),
  checkHeadline (@Vibe.thm_cm_countermodel_1d_c2),
  checkHeadline (@Vibe.thm_cm_countermodel_free_tn_and_on),
  checkHeadline (@Vibe.thm_cm_countermodel_octonion_nonassociative),
  checkHeadline (@Vibe.thm_cm_countermodel_a4_and_b4_roots),
  checkHeadline (@Vibe.thm_cm_countermodel_euclidean_3433),
  checkHeadline (@Vibe.thm_cm_countermodel_static_vacuum_achiral),
  checkHeadline (@Vibe.thm_cm_five_competing_universes_separation)
]

/-- `Vibe.ParityUniqueness` (14 headline theorems). -/
private def manifest_ParityUniqueness : List Unit := [
  checkHeadline (@Vibe.thm_pu_dn_self_dual_iff_four),
  checkHeadline (@Vibe.thm_pu_dn_facet_vertex_uniformity_iff_four),
  checkHeadline (@Vibe.thm_pu_coxeter_character_even_p),
  checkHeadline (@Vibe.thm_pu_gram_det_343p),
  checkHeadline (@Vibe.thm_pu_parity_and_finite_covolume_uniquely_force_3434),
  checkHeadline (@Vibe.thm_pu_class_swap_left_involution_and_parity),
  checkHeadline (@Vibe.thm_pu_infinite_mesh_J_config_neutrality),
  checkHeadline (@Vibe.thm_pu_infinite_mesh_involutive_neutrality),
  checkHeadline (@Vibe.thm_pu_witness_C_odd_and_L_breaks_PhiOdd),
  checkHeadline (@Vibe.thm_pu_hurwitz_2t_closure_and_order_24),
  checkHeadline (@Vibe.thm_pu_q8_and_h_generate_2t),
  checkHeadline (@Vibe.thm_pu_2t_polar_facet_normal_duality),
  checkHeadline (@Vibe.thm_pu_even_parity_t4_shortest_is_d4),
  checkHeadline (@Vibe.thm_pu_torsor_chart_independence)
]

/-- `Vibe.CausalFoliation` (11 headline theorems). -/
private def manifest_CausalFoliation : List Unit := [
  checkHeadline (@Vibe.thm_cf_facet_pairing_free_involution),
  checkHeadline (@Vibe.thm_cf_edge_swap_involution_and_comm),
  checkHeadline (@Vibe.thm_cf_stream_eq_rev_comp_edge_swap),
  checkHeadline (@Vibe.thm_cf_on_site_commutes_with_rev_and_disjoint_edge),
  checkHeadline (@Vibe.thm_cf_beat_factorization_R_Eswap_W),
  checkHeadline (@Vibe.thm_cf_tomonaga_schwinger_foliation_invariance),
  checkHeadline (@Vibe.thm_cf_valid_cut_lipschitz_and_diamond),
  checkHeadline (@Vibe.thm_cf_vibe_causal_foliation_invariance),
  checkHeadline (@Vibe.thm_cf_spacelike_microcausality),
  checkHeadline (@Vibe.thm_cf_activity_zero_iff_v1),
  checkHeadline (@Vibe.thm_cf_edge_swap_conserves_Q_and_D)
]

/-- `Vibe.SpectralSharp` (12 headline theorems). -/
private def manifest_SpectralSharp : List Unit := [
  checkHeadline (@Vibe.thm_ss_reciprocal_edge_amgm),
  checkHeadline (@Vibe.thm_ss_finite_reciprocal_schur_bound),
  checkHeadline (@Vibe.thm_ss_d4_comm_cliques_and_transitions),
  checkHeadline (@Vibe.thm_ss_foata_detailed_balance),
  checkHeadline (@Vibe.thm_ss_three_rational_row_sums),
  checkHeadline (@Vibe.thm_ss_spectral_radius_lt_12),
  checkHeadline (@Vibe.thm_ss_normalized_gap_gt_half),
  checkHeadline (@Vibe.thm_ss_refined_3rat_bound),
  checkHeadline (@Vibe.thm_ss_racg_subgraph_schur_bound),
  checkHeadline (@Vibe.thm_ss_stratum_rayleigh_exact),
  checkHeadline (@Vibe.thm_ss_rayleigh_lower_gt_11),
  checkHeadline (@Vibe.thm_ss_spectral_bracket_11_12)
]

/-- `Vibe.BallisticDoublon` (12 headline theorems). -/
private def manifest_BallisticDoublon : List Unit := [
  checkHeadline (@Vibe.thm_bd_twiceForm_baseCenter_and_height),
  checkHeadline (@Vibe.thm_bd_coxeter_antipodal_sum_six),
  checkHeadline (@Vibe.thm_bd_hyperbolic_height_convexity),
  checkHeadline (@Vibe.thm_bd_word_height_pure_even_integer),
  checkHeadline (@Vibe.thm_bd_frontier_no_antipodal_arrival_pair),
  checkHeadline (@Vibe.thm_bd_ballistic_recurrence_strict_growth),
  checkHeadline (@Vibe.thm_bd_ballistic_no_periodic_compacton),
  checkHeadline (@Vibe.thm_bd_coin_strict_outward_transmission),
  checkHeadline (@Vibe.thm_bd_frontier_leakage_exact_eigenvalues),
  checkHeadline (@Vibe.thm_bd_doublon_eigenvalue_unit_modulus),
  checkHeadline (@Vibe.thm_bd_doublon_infinite_line_eigenstate),
  checkHeadline (@Vibe.thm_bd_doublon_exact_norm_and_ipr)
]

/-- `Vibe.HolographicCode` (9 headline theorems). -/
private def manifest_HolographicCode : List Unit := [
  checkHeadline (@Vibe.thm_hc_wf4_generators_match_chirality),
  checkHeadline (@Vibe.thm_hc_s3_clifford_homomorphism),
  checkHeadline (@Vibe.thm_hc_orthogonal_block_decomposition),
  checkHeadline (@Vibe.thm_hc_w9_weight4_vs_weight6_split),
  checkHeadline (@Vibe.thm_hc_code_24_1_8_stabilizer_valid),
  checkHeadline (@Vibe.thm_hc_code_24_1_8_wf4_covariant),
  checkHeadline (@Vibe.thm_hc_code_24_1_8_triality_bulk_logical),
  checkHeadline (@Vibe.thm_hc_code_24_0_6_lagrangian_wf4_covariant),
  checkHeadline (@Vibe.thm_hc_native_d4_css_obstruction)
]

/-- `Vibe.HolographicCodeExt` (9 headline theorems). -/
private def manifest_HolographicCodeExt : List Unit := [
  checkHeadline (@Vibe.thm_hce_darboux_dual_basis_and_completeness),
  checkHeadline (@Vibe.thm_hce_wf4_orbit_collapse_5_and_7),
  checkHeadline (@Vibe.thm_hce_5uniform_bulk23_and_pure24),
  checkHeadline (@Vibe.thm_hce_pure24_exact_distance_6),
  checkHeadline (@Vibe.thm_hce_bulk23_all_7erasure_recovery),
  checkHeadline (@Vibe.thm_hce_bulk23_exact_distance_8),
  checkHeadline (@Vibe.thm_hce_3434_height_parity_and_inward_le_3),
  checkHeadline (@Vibe.thm_hce_bulk23_dock_isometric_pushing),
  checkHeadline (@Vibe.thm_hce_infinite_radius_happy_isometry_and_greedy_reconstruction)
]

/-- `Vibe.D4MassGap` (13 headline theorems). -/
private def manifest_D4MassGap : List Unit := [
  checkHeadline (@Vibe.thm_mg_d4_pos_roots_and_frozen_rp),
  checkHeadline (@Vibe.thm_mg_unfixed_L12_and_axial_M11_blocks),
  checkHeadline (@Vibe.thm_mg_axial_perron_eigenvector_and_bracket),
  checkHeadline (@Vibe.thm_mg_su2_vmf_spectral_gap_and_variance_identities),
  checkHeadline (@Vibe.thm_mg_su2_thresholds_and_be_ratios),
  checkHeadline (@Vibe.thm_mg_dobrushin_power_and_geometric_decay),
  checkHeadline (@Vibe.thm_mg_d4_axial_dobrushin_instantiation),
  checkHeadline (@Vibe.thm_mg_h12_graph_and_3forest_partition),
  checkHeadline (@Vibe.thm_mg_h12_exact_fractional_arboricity_32_over_11),
  checkHeadline (@Vibe.thm_mg_bfs_polymer_step_ratio_all_n),
  checkHeadline (@Vibe.thm_mg_d4_tetrahedra_per_triangle_eq_3),
  checkHeadline (@Vibe.thm_mg_su3_closed_form_w1_beyond_be),
  checkHeadline (@Vibe.thm_mg_su3_axial_dobrushin_instantiation)
]

/-- `Vibe.D4MassGapExt` (11 headline theorems). -/
private def manifest_D4MassGapExt : List Unit := [
  checkHeadline (@Vibe.thm_mge_alt_x0_planes_forest_rp_and_acyclic),
  checkHeadline (@Vibe.thm_mge_alt_x0_planes_quotient_M88_structure),
  checkHeadline (@Vibe.thm_mge_alt_x0_planes_spectral_bound_and_contraction),
  checkHeadline (@Vibe.thm_mge_su3_staple_convex_hull_algebraic),
  checkHeadline (@Vibe.thm_mge_su3_maximal_torus_and_cardano_invariants),
  checkHeadline (@Vibe.thm_mge_su3_weyl_dim_and_k2_casimir_spectrum),
  checkHeadline (@Vibe.thm_mge_su3_pieri_branching_and_weight_sectors),
  checkHeadline (@Vibe.thm_mge_su2_chordal_region1_and_region3_bounds),
  checkHeadline (@Vibe.thm_mge_su2_wedge_coverage_and_block_matrix),
  checkHeadline (@Vibe.thm_mge_su2_wedge_dobrushin_contraction),
  checkHeadline (@Vibe.thm_mge_su2_and_su3_sharp_threshold_ratios)
]

/-- `Vibe.SpectralSharpExt` (9 headline theorems). -/
private def manifest_SpectralSharpExt : List Unit := [
  checkHeadline (@Vibe.thm_sse_wf4_automorphisms_and_216_cliques),
  checkHeadline (@Vibe.thm_sse_depth2_automaton_and_shell_growth),
  checkHeadline (@Vibe.thm_sse_depth2_flag_reciprocity),
  checkHeadline (@Vibe.thm_sse_depth2_nagnibeda_upper_bound),
  checkHeadline (@Vibe.thm_sse_depth2_subgraph_schur_bound),
  checkHeadline (@Vibe.thm_sse_q3_link_and_zero_cascade),
  checkHeadline (@Vibe.thm_sse_cf_57_orbits_and_exact_word_sum),
  checkHeadline (@Vibe.thm_sse_cf_lower_bound),
  checkHeadline (@Vibe.thm_sse_combined_spectral_bracket)
]

/-- `Vibe.CompositeTrion` (9 headline theorems). -/
private def manifest_CompositeTrion : List Unit := [
  checkHeadline (@Vibe.thm_ct_trion_eigenvalue_and_ratio),
  checkHeadline (@Vibe.thm_ct_trion_gate_and_collision_modes),
  checkHeadline (@Vibe.thm_ct_trion_shift_pullback_exact),
  checkHeadline (@Vibe.thm_ct_trion_infinite_line_eigenstate),
  checkHeadline (@Vibe.thm_ct_trion_norm_contact_and_ipr),
  checkHeadline (@Vibe.thm_ct_trion_gap_separation),
  checkHeadline (@Vibe.thm_ct_mpair_gap_margin),
  checkHeadline (@Vibe.thm_ct_hyperbolic_excision_pocket),
  checkHeadline (@Vibe.thm_ct_holographic_rate_depressed_cubic)
]

/-- `Vibe.DynamicalHolography` (10 headline theorems). -/
private def manifest_DynamicalHolography : List Unit := [
  checkHeadline (@Vibe.dh_mpair_trivial_on_code),
  checkHeadline (@Vibe.dh_monomial_fock_clifford_classification),
  checkHeadline (@Vibe.dh_single_edge_wf4_nogo),
  checkHeadline (@Vibe.dh_ustar_and_unn_symplectic_covariant),
  checkHeadline (@Vibe.dh_floquet_and_boundary_lift_algebra),
  checkHeadline (@Vibe.dh_dock_clifford_uniform_and_streaming_audit),
  checkHeadline (@Vibe.dh_happy_b1_d40_and_b2_d98),
  checkHeadline (@Vibe.dh_b1_single_cone_threshold),
  checkHeadline (@Vibe.dh_cusp_d0_gauss_law_and_dge1_cliques),
  checkHeadline (@Vibe.dh_b1_stabilizer_code_contraction_invariants)
]

/-- `Vibe.UniversalityObstructions` (7 headline theorems). -/
private def manifest_UniversalityObstructions : List Unit := [
  checkHeadline (@Vibe.thm_univ_z216_parity_and_role_multiset_all_time),
  checkHeadline (@Vibe.thm_univ_dispersion_floor_and_rapidity_nogo),
  checkHeadline (@Vibe.thm_univ_mpair_ceiling_and_role_pigeonhole),
  checkHeadline (@Vibe.thm_univ_yb_crossing_and_dim_ceiling),
  checkHeadline (@Vibe.thm_univ_unitary_halting_nogo_and_w0_clearance),
  checkHeadline (@Vibe.thm_univ_geodesic_2plane_and_junction_cap),
  checkHeadline (@Vibe.thm_univ_mod2_triality_and_l7_bragg_gap)
]

/-- `Vibe.StandardModelCore` (6 headline theorems). -/
private def manifest_StandardModelCore : List Unit := [
  checkHeadline (@Vibe.thm_sm_anomaly_cancellation_and_z6_quotient),
  checkHeadline (@Vibe.thm_sm_so5_custodial_rho_one_and_center_parity),
  checkHeadline (@Vibe.thm_sm_pure_zomega_slab_ir_light_mass),
  checkHeadline (@Vibe.thm_sm_asl23_two_transitivity_and_oh_triality_obstruction),
  checkHeadline (@Vibe.thm_sm_ckr_3d_bosonization_and_fermion_exchange),
  checkHeadline (@Vibe.thm_sm_cusp_shell_recurrence_and_baryon_charge)
]

/-- `Vibe.StandardModelMathlib` (12 headline theorems). -/
private def manifest_StandardModelMathlib : List Unit := [
  checkHeadline (@Vibe.thm_ml_pure_ternary_odd_dim_parity_obstruction),
  checkHeadline (@Vibe.thm_ml_ternary_qutrit_power_odd),
  checkHeadline (@Vibe.thm_ml_so5_custodial_rho_eq_one_real),
  checkHeadline (@Vibe.thm_ml_su3w_custodial_violation_real),
  checkHeadline (@Vibe.thm_ml_su3w_unitary_and_zeta18_complex),
  checkHeadline (@Vibe.thm_ml_z6_sm_quotient_and_baryon_quantization),
  checkHeadline (@Vibe.thm_ml_steinberg_cubic_and_zeta18_gap_real),
  checkHeadline (@Vibe.thm_ml_d4_outer_triality_fprim_det),
  checkHeadline (@Vibe.thm_ml_d4_dual_24cell_voronoi_kin),
  checkHeadline (@Vibe.thm_ml_d4_honeycomb_duality_and_villain_sd),
  checkHeadline (@Vibe.thm_ml_2tr_character_table_and_rank1_origin),
  checkHeadline (@Vibe.thm_ml_sl23_explicit_reps_and_character_table)
]

/-- `Vibe.LogicEmergence` (8 headline theorems). -/
private def manifest_LogicEmergence : List Unit := [
  checkHeadline (@Vibe.thm_le_bug1_e_invariance_vs_intermodel_counterexample),
  checkHeadline (@Vibe.thm_le_bug2_equiv_disjunction_counterexample_and_eqvgen_join),
  checkHeadline (@Vibe.thm_le_bug3_exogenous_measure_contradiction_and_pushforward_fix),
  checkHeadline (@Vibe.thm_le_strict_transitivity_and_ouroboros_collapse),
  checkHeadline (@Vibe.thm_le_constrained_asymmetry_and_non_transitivity),
  checkHeadline (@Vibe.thm_le_vibe_z2_parity_and_z6_quotient_emergence),
  checkHeadline (@Vibe.thm_le_vibe_d4_triality_torus_emergence),
  checkHeadline (@Vibe.thm_le_fockbeat_z2_48_emergence_bridge)
]

/-- `Vibe.PlebanskiDarkFlux` (8 headline theorems). -/
private def manifest_PlebanskiDarkFlux : List Unit := [
  checkHeadline (@Vibe.thm_untwisted_anomaly_uniqueness),
  checkHeadline (@Vibe.thm_vq2_dark_sector_stability),
  checkHeadline (@Vibe.pleb_simplex_wedge_identities),
  checkHeadline (@Vibe.thm_plebanski_24cell_simplicity_and_closure),
  checkHeadline (@Vibe.thm_nec_monotone_velocity_bound),
  checkHeadline (@Vibe.thm_q8_witten_z2_flux_parity),
  checkHeadline (@Vibe.thm_zero_veto_3smooth_closure),
  checkHeadline (@Vibe.thm_wf4_spin2_diffeo_uniqueness)
]

/-- `Vibe.ChiralUniversality` (9 headline theorems). -/
private def manifest_ChiralUniversality : List Unit := [
  checkHeadline (@Vibe.thm_chiral_k1_single_line_obstruction),
  checkHeadline (@Vibe.thm_wf4plus_orth_pair_orbit_and_c4_stabilizer),
  checkHeadline (@Vibe.thm_chiral_rot90_order4_and_equivariant),
  checkHeadline (@Vibe.thm_univ5_bijective_equivariant_conservative),
  checkHeadline (@Vibe.thm_strong15_launcher_and_unified_bijection),
  checkHeadline (@Vibe.thm_global_pca_bijection),
  checkHeadline (@Vibe.thm_horosphere_flat_z2_and_global_bijection),
  checkHeadline (@Vibe.thm_chiral_parabolic_disjointness),
  checkHeadline (@Vibe.thm_chiral_3pulse_modular_collision_avoidance)
]

/-- `Vibe.HolographicCodes` (4 headline theorems). -/
private def manifest_HolographicCodes : List Unit := [
  checkHeadline (@Vibe.thm_hc_golay11_css_exact_distance_5),
  checkHeadline (@Vibe.thm_hc_slice12_symplectic_darboux_k1),
  checkHeadline (@Vibe.thm_hc_slice12_exact_distance_4_and_erasure),
  checkHeadline (@Vibe.thm_hc_slice12_bare_leakage_rates)
]

/-- `Vibe.TracklessEmergence` (4 headline theorems). -/
private def manifest_TracklessEmergence : List Unit := [
  checkHeadline (@Vibe.Trackless.thm_trackless_2body_collision_threshold),
  checkHeadline (@Vibe.Trackless.thm_reversible_nucleation_body_bound),
  checkHeadline (@Vibe.Trackless.thm_trackless5_bijective_equivariant_conservative),
  checkHeadline (@Vibe.Trackless.thm_trackless5_synthesis_witnesses_and_global_bijection)
]

/-- `Vibe.SpectralAndContours` (9 headline theorems). -/
private def manifest_SpectralAndContours : List Unit := [
  checkHeadline (@Vibe.thm_sc_rat_reciprocal_schur_bound),
  checkHeadline (@Vibe.thm_sc_depth3_automaton_and_shell_growth),
  checkHeadline (@Vibe.thm_sc_depth3_220_flags_and_reciprocity),
  checkHeadline (@Vibe.thm_sc_depth3_nagnibeda_upper_and_subgraph_bound),
  checkHeadline (@Vibe.thm_sc_combined_spectral_bracket),
  checkHeadline (@Vibe.thm_sc_gamma24_nonchordality_and_cusp_horosphere),
  checkHeadline (@Vibe.thm_sc_parabolic_word_convexity),
  checkHeadline (@Vibe.thm_sc_parikh_non_semilinearity),
  checkHeadline (@Vibe.thm_sc_d0l_contour_systems)
]

/-- `Vibe.LineScattering` (7 headline theorems). -/
private def manifest_LineScattering : List Unit := [
  checkHeadline (@Vibe.LineScattering.thm_line_mode_eigenvector),
  checkHeadline (@Vibe.LineScattering.thm_line_s_is_yang),
  checkHeadline (@Vibe.LineScattering.thm_line_opposite_reflects),
  checkHeadline (@Vibe.LineScattering.thm_line_spectator_symmetric),
  checkHeadline (@Vibe.LineScattering.thm_line_yang_baxter_one_tone),
  checkHeadline (@Vibe.LineScattering.thm_line_mixed_tone_defect),
  checkHeadline (@Vibe.LineScattering.thm_line_opposite_between_factorizes)
]

/-- `Vibe.NoContraction` (3 headline theorems). -/
private def manifest_NoContraction : List Unit := [
  checkHeadline (@Vibe.thm_ms_no_strict_contraction_of_surjective),
  checkHeadline (@Vibe.thm_ms_reversible_no_global_contraction),
  checkHeadline (@Vibe.thm_ms_reversible_some_pair_not_shrunk)
]

/-- `Vibe.PairRules` (10 headline theorems). -/
private def manifest_PairRules : List Unit := [
  checkHeadline (@Vibe.pr_mem_allPairs),
  checkHeadline (@Vibe.pr_table_sumPres),
  checkHeadline (@Vibe.pr_table_code),
  checkHeadline (@Vibe.pr_code_table),
  checkHeadline (@Vibe.pr_rule_codes_eq),
  checkHeadline (@Vibe.thm_pair_rules_card),
  checkHeadline (@Vibe.pr_rule_of),
  checkHeadline (@Vibe.thm_pair_rule_classes),
  checkHeadline (@Vibe.thm_pair_rule_vacuum_iff),
  checkHeadline (@Vibe.thm_pair_rule_inverse)
]

/-- `Vibe.PartitionedStep` (2 headline theorems). -/
private def manifest_PartitionedStep : List Unit := [
  checkHeadline (@Vibe.thm_cf_partitioned_block_global_invariants),
  checkHeadline (@Vibe.thm_cf_partitioned_rule_step_bijective)
]

/-- `Vibe.QuantumBoundary` (2 headline theorems). -/
private def manifest_QuantumBoundary : List Unit := [
  checkHeadline (@Vibe.QuantumBoundary.thm_q_dephased_unitary_doubly_stochastic),
  checkHeadline (@Vibe.QuantumBoundary.thm_q_dephased_line_coin)
]

/-- `Vibe.QuantumGates` (3 headline theorems). -/
private def manifest_QuantumGates : List Unit := [
  checkHeadline (@Vibe.QuantumGates.thm_q_meet_gates_unitary),
  checkHeadline (@Vibe.QuantumGates.thm_q_role_swap_two_thirds),
  checkHeadline (@Vibe.QuantumGates.thm_q_sym3_cz_minus_one)
]

/-- `Vibe.QuantumMemory` (2 headline theorems). -/
private def manifest_QuantumMemory : List Unit := [
  checkHeadline (@Vibe.QuantumMemory.thm_q_code_space_invariant),
  checkHeadline (@Vibe.QuantumMemory.thm_q_pair_mixer_breaks_dfs)
]

/-- `Vibe.SimulationContract` (8 headline theorems). -/
private def manifest_SimulationContract : List Unit := [
  checkHeadline (@Vibe.SimulationContract.thm_cf_simulation_contract_commutes_composition),
  checkHeadline (@Vibe.SimulationContract.thm_cf_simulation_contract_composition),
  checkHeadline (@Vibe.SimulationContract.thm_cf_simulation_contract_power),
  checkHeadline (@Vibe.SimulationContract.thm_cf_simulation_contract_identity),
  checkHeadline (@Vibe.SimulationContract.thm_cf_simulation_contract_subset_invariant),
  checkHeadline (@Vibe.SimulationContract.thm_cf_simulation_contract_rule_unique),
  checkHeadline (@Vibe.SimulationContract.thm_cf_full_swap_brick2_contract),
  checkHeadline (@Vibe.SimulationContract.thm_cf_full_swap_brick2_contract_two_rounds)
]

/-- `Vibe.WireInvariant` (11 headline theorems). -/
private def manifest_WireInvariant : List Unit := [
  checkHeadline (@Vibe.WireInvariant.thm_wire_bca_passengers),
  checkHeadline (@Vibe.WireInvariant.thm_wire_cab_passengers),
  checkHeadline (@Vibe.WireInvariant.thm_wire_cab_id_backward),
  checkHeadline (@Vibe.WireInvariant.thm_wire_cab_id_no_forward),
  checkHeadline (@Vibe.WireInvariant.thm_wire_bca_rays),
  checkHeadline (@Vibe.WireInvariant.thm_wire_cab_rays),
  checkHeadline (@Vibe.WireInvariant.thm_wire_cab_id_left_ray),
  checkHeadline (@Vibe.WireInvariant.thm_wire_bca_no_neg),
  checkHeadline (@Vibe.WireInvariant.thm_wire_cab_no_neg),
  checkHeadline (@Vibe.WireInvariant.thm_wire_bca_no_min_max),
  checkHeadline (@Vibe.WireInvariant.thm_wire_cab_no_min_max)
]

/-- `Vibe.Compute.Association` (6 headline theorems). -/
private def manifest_Compute_Association : List Unit := [
  checkHeadline (@Vibe.Compute.thm_cmp_completion_charges.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_vacuum_rule_completion_bound.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_no_erase_flip_completion.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_vacuum_rule_no_erase_flip.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_closed_coincidence_transient.{0, 0}),
  checkHeadline (@Vibe.Compute.thm_cmp_closed_box_completion_transient.{0})
]

/-- `Vibe.Compute.BeatLink` (7 headline theorems). -/
private def manifest_Compute_BeatLink : List Unit := [
  checkHeadline (@Vibe.Compute.gen_bare_beat_coeffs_eq),
  checkHeadline (@Vibe.Compute.gen_bare_beat_layers_eq),
  checkHeadline (@Vibe.Compute.gen_bare_beat_beat_eq),
  checkHeadline (@Vibe.Compute.gen_bare_beat_family_eq),
  checkHeadline (@Vibe.Compute.gen_bare_beat_neighbours_eq),
  checkHeadline (@Vibe.Compute.thm_beat_link_family),
  checkHeadline (@Vibe.Compute.thm_beat_link_q0_gates)
]

/-- `Vibe.Compute.Boundary` (10 headline theorems). -/
private def manifest_Compute_Boundary : List Unit := [
  checkHeadline (@Vibe.Compute.thm_cmp_perturbation_never_meets.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_finite_perm_return.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_closed_box_no_repair.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_export_injective.{0, 0, 0}),
  checkHeadline (@Vibe.Compute.thm_cmp_landauer_export.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_d_theorem_abstract.{0, 0, 0}),
  checkHeadline (@Vibe.Compute.thm_cmp_d_theorem.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_d_no_repair_of_erase.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_z3_linear_additive),
  checkHeadline (@Vibe.Compute.thm_cmp_z3_superposition.{0})
]

/-- `Vibe.Compute.Canon` (14 headline theorems). -/
private def manifest_Compute_Canon : List Unit := [
  checkHeadline (@Vibe.Compute.Canon.thm_canon_rule_group_iff_core),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_rule_code_equiv),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_rule_group_card),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_rule_group_gen),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_klein),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_orbit_iff_core),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_rule_classes),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_block_eq_core),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_block_perm),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_round_perm.{0}),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_round_eq_core.{0}),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_no_strict_contraction.{0}),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_no_contraction_int_iff),
  checkHeadline (@Vibe.Compute.Canon.thm_canon_bijection_no_collapse.{0})
]

/-- `Vibe.Compute.Charge` (8 headline theorems). -/
private def manifest_Compute_Charge : List Unit := [
  checkHeadline (@Vibe.Compute.thm_cmp_relcharge_conserved.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_relcharge_one_sign),
  checkHeadline (@Vibe.Compute.thm_cmp_offcount_charge_bound.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_species_never_grow.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_copies_need_charge.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_copies_need_species.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_quiet_cells),
  checkHeadline (@Vibe.Compute.thm_cmp_no_copy_without_food.{0})
]

/-- `Vibe.Compute.CoverDistance` (15 headline theorems). -/
private def manifest_Compute_CoverDistance : List Unit := [
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_exists_lift.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_lift_unique.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_dist_le.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_dist_eq.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_injOn_ball.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_adj_ball.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_ball_iso.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_lifts_of_injOn.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_lifts_of_ball_embeds.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_systole_le.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_systole_sharp.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_dist_gap.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_systole_even.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_cover_systole_odd.{0, 0}),
  checkHeadline (@Vibe.Compute.GraphCover.thm_surface_limited_reads.{0, 0})
]

/-- `Vibe.Compute.Devices` (17 headline theorems). -/
private def manifest_Compute_Devices : List Unit := [
  checkHeadline (@Vibe.Compute.Devices.thm_dev_one_input_card),
  checkHeadline (@Vibe.Compute.Devices.gen_devices_rule_eq),
  checkHeadline (@Vibe.Compute.Devices.gen_devices_word_index_eq),
  checkHeadline (@Vibe.Compute.Devices.gen_devices_identity_census_eq),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_developments_distinct.{0, 0}),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_identity_one_input.{0}),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_identity_realizes_one_input.{0}),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_identity_exactly_one_input.{0}),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_capacity_ceiling.{0, 0}),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_template_no_go.{0, 0}),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_credit_needs_both_inputs.{0, 0}),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_collective_one_device.{0, 0, 0}),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_apart_one_input.{0}),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_apart_any_entities.{0, 0, 0}),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_disconnected_region_locality.{0}),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_interaction_headroom.{0, 0}),
  checkHeadline (@Vibe.Compute.Devices.thm_dev_primitive_developments_distinct)
]

/-- `Vibe.Compute.FiniteInteractionSpecies` (6 headline theorems). -/
private def manifest_Compute_FiniteInteractionSpecies : List Unit := [
  checkHeadline (@Vibe.Compute.SpeciesLine.thm_fis_occupancy_meetings),
  checkHeadline (@Vibe.Compute.SpeciesLine.thm_fis_mover_meetings),
  checkHeadline (@Vibe.Compute.SpeciesLine.thm_fis_mirror_meetings),
  checkHeadline (@Vibe.Compute.SpeciesLine.thm_fis_static_meet_forever),
  checkHeadline (@Vibe.Compute.SpeciesLine.thm_fis_species_cells),
  checkHeadline (@Vibe.Compute.SpeciesLine.thm_fis_static_cells)
]

/-- `Vibe.Compute.FiniteInteractionWire` (6 headline theorems). -/
private def manifest_Compute_FiniteInteractionWire : List Unit := [
  checkHeadline (@Vibe.Compute.WireLine.thm_fiw_deficit_two_steps),
  checkHeadline (@Vibe.Compute.WireLine.thm_fiw_grid_finite),
  checkHeadline (@Vibe.Compute.WireLine.thm_fiw_ray_bridge),
  checkHeadline (@Vibe.Compute.WireLine.thm_fiw_line_finite),
  checkHeadline (@Vibe.Compute.WireLine.thm_fiw_free_flight),
  checkHeadline (@Vibe.Compute.WireLine.thm_fiw_wire_cells)
]

/-- `Vibe.Compute.Frontier` (9 headline theorems). -/
private def manifest_Compute_Frontier : List Unit := [
  checkHeadline (@Vibe.Compute.Frontier.thm_frontier_discovered_field),
  checkHeadline (@Vibe.Compute.Frontier.thm_frontier_lights_iff),
  checkHeadline (@Vibe.Compute.Frontier.thm_frontier_never_early),
  checkHeadline (@Vibe.Compute.Frontier.thm_frontier_unreachable_dark),
  checkHeadline (@Vibe.Compute.Frontier.thm_frontier_readback_shortest),
  checkHeadline (@Vibe.Compute.Frontier.thm_frontier_readback_earlier),
  checkHeadline (@Vibe.Compute.Frontier.thm_frontier_readback_lucas),
  checkHeadline (@Vibe.Compute.Frontier.thm_frontier_isDist_simple_graph),
  checkHeadline (@Vibe.Compute.Frontier.thm_frontier_readback_simple_graph)
]

/-- `Vibe.Compute.GateSetRank` (6 headline theorems). -/
private def manifest_Compute_GateSetRank : List Unit := [
  checkHeadline (@Vibe.Compute.GateSetRank.thm_gsr_transpositions_involutive),
  checkHeadline (@Vibe.Compute.GateSetRank.gen_gsr_generators_eq),
  checkHeadline (@Vibe.Compute.GateSetRank.thm_gsr_sector_projector),
  checkHeadline (@Vibe.Compute.GateSetRank.thm_gsr_generators_in_sector),
  checkHeadline (@Vibe.Compute.GateSetRank.gen_gsr_krylov_degrees_eq),
  checkHeadline (@Vibe.Compute.GateSetRank.thm_gsr_krylov_degrees)
]

/-- `Vibe.Compute.KleeneCertificates` (8 headline theorems). -/
private def manifest_Compute_KleeneCertificates : List Unit := [
  checkHeadline (@Vibe.Compute.Kleene.gen_kleene_layouts_eq),
  checkHeadline (@Vibe.Compute.Kleene.thm_kleene_neg_width_nine),
  checkHeadline (@Vibe.Compute.Kleene.thm_kleene_min_max_width_twelve),
  checkHeadline (@Vibe.Compute.Kleene.thm_kleene_register_move.{0}),
  checkHeadline (@Vibe.Compute.Kleene.thm_kleene_register_stay.{0}),
  checkHeadline (@Vibe.Compute.Kleene.thm_kleene_counter_add_sub),
  checkHeadline (@Vibe.Compute.Kleene.gen_kleene_counter_eq),
  checkHeadline (@Vibe.Compute.Kleene.thm_kleene_counter_cases)
]

/-- `Vibe.Compute.LineScatteringExt` (17 headline theorems). -/
private def manifest_Compute_LineScatteringExt : List Unit := [
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_det_left_factor),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_det_left_nonzero_point),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_s_unique),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_im_product),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_rapidity_square),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_rapidity_square_injective),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_rapidity_nonzero),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_velocity_rapidity),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_two_to_one_factor),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_rapidity_bridge),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_doorb_mismatch_denominator),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_doorb_coincidence),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_doorb_orientations),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_s_unique_field),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_equal_rapidity_iff),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_equal_velocity_iff),
  checkHeadline (@Vibe.LineScatteringExt.thm_lsx_doorb_symmetric_diffracts)
]

/-- `Vibe.Compute.LinesMeetOnce` (7 headline theorems). -/
private def manifest_Compute_LinesMeetOnce : List Unit := [
  checkHeadline (@Vibe.Compute.thm_lines_meet_once_at_dock),
  checkHeadline (@Vibe.Compute.thm_lines_meet_once_lorentz),
  checkHeadline (@Vibe.Compute.thm_lines_meet_once),
  checkHeadline (@Vibe.Compute.gen_beat_roots_eq),
  checkHeadline (@Vibe.Compute.gen_beat_opposite_eq),
  checkHeadline (@Vibe.Compute.gen_beat_lines_eq),
  checkHeadline (@Vibe.Compute.gen_beat_line_centers_eq)
]

/-- `Vibe.Compute.Lumpability` (14 headline theorems). -/
private def manifest_Compute_Lumpability : List Unit := [
  checkHeadline (@Vibe.Compute.thm_lump_iff_no_conflict.{0, 0}),
  checkHeadline (@Vibe.Compute.thm_lump_window_conflict.{0, 0, 0}),
  checkHeadline (@Vibe.Compute.thm_lump_round_window_conflict.{0, 0, 0}),
  checkHeadline (@Vibe.Compute.thm_lump_mate_path_orientation_free.{0}),
  checkHeadline (@Vibe.Compute.thm_lump_lone_rule_dichotomy),
  checkHeadline (@Vibe.Compute.thm_lump_lone_hypotheses_of_charge),
  checkHeadline (@Vibe.Compute.thm_lump_lone_track.{0}),
  checkHeadline (@Vibe.Compute.thm_lump_lone_split_nogo.{0, 0, 0}),
  checkHeadline (@Vibe.Compute.thm_lump_full_swap_transport.{0, 0, 0, 0}),
  checkHeadline (@Vibe.Compute.thm_lump_split_decided_by_quotient.{0, 0, 0}),
  checkHeadline (@Vibe.Compute.thm_lump_line_witness_sound),
  checkHeadline (@Vibe.Compute.thm_lump_line_conflict_witnesses),
  checkHeadline (@Vibe.Compute.gen_lump_block_maps_eq),
  checkHeadline (@Vibe.Compute.gen_partitioned_ring_eq)
]

/-- `Vibe.Compute.MeshNoGo` (7 headline theorems). -/
private def manifest_Compute_MeshNoGo : List Unit := [
  checkHeadline (@Vibe.Compute.thm_nogo_layer_transport.{0}),
  checkHeadline (@Vibe.Compute.thm_nogo_transport_test.{0}),
  checkHeadline (@Vibe.Compute.thm_nogo_no_hereditary.{0}),
  checkHeadline (@Vibe.Compute.thm_nogo_feedback_cells.{0}),
  checkHeadline (@Vibe.Compute.thm_nogo_write_impossible.{0}),
  checkHeadline (@Vibe.Compute.thm_nogo_species_cells.{0}),
  checkHeadline (@Vibe.Compute.thm_nogo_hereditary_cells.{0})
]

/-- `Vibe.Compute.PairRuleLink` (2 headline theorems). -/
private def manifest_Compute_PairRuleLink : List Unit := [
  checkHeadline (@Vibe.PairRuleLink.gen_pair_tones_eq),
  checkHeadline (@Vibe.PairRuleLink.gen_pair_rules_eq)
]

/-- `Vibe.Compute.QuantumCoarse` (10 headline theorems). -/
private def manifest_Compute_QuantumCoarse : List Unit := [
  checkHeadline (@Vibe.Compute.thm_qc_lone_walk),
  checkHeadline (@Vibe.Compute.thm_qc_monomial_only_vacuum),
  checkHeadline (@Vibe.Compute.thm_qc_lone_branch),
  checkHeadline (@Vibe.Compute.thm_qc_coarse_nogo),
  checkHeadline (@Vibe.Compute.thm_qc_lone_split),
  checkHeadline (@Vibe.Compute.thm_qc_lone_targets),
  checkHeadline (@Vibe.Compute.gen_quantum_coarse_maps_eq),
  checkHeadline (@Vibe.Compute.thm_qc_declared_maps_lone),
  checkHeadline (@Vibe.Compute.thm_qc_declared_maps_nogo),
  checkHeadline (@Vibe.Compute.thm_qc_paired_sign_nogo)
]

/-- `Vibe.Compute.QuantumWalk` (24 headline theorems). -/
private def manifest_Compute_QuantumWalk : List Unit := [
  checkHeadline (@Vibe.Compute.groverCoin_apply.{0}),
  checkHeadline (@Vibe.Compute.thm_qw_coin_transpose.{0}),
  checkHeadline (@Vibe.Compute.groverCoin_mul_self.{0}),
  checkHeadline (@Vibe.Compute.thm_qw_coin_sq_eq_one_iff.{0}),
  checkHeadline (@Vibe.Compute.thm_qw_coin_orthogonal_iff.{0}),
  checkHeadline (@Vibe.Compute.thm_qw_coin_orthogonal_iff_domain.{0}),
  checkHeadline (@Vibe.Compute.thm_qw_coin_exists_iff.{0}),
  checkHeadline (@Vibe.Compute.thm_qw_grover_coin_orthogonal.{0}),
  checkHeadline (@Vibe.Compute.thm_qw_coin_two_is_swap.{0}),
  checkHeadline (@Vibe.Compute.thm_qw_two_div_mem_z_sixth_iff),
  checkHeadline (@Vibe.Compute.thm_qw_exact_degrees_le_24),
  checkHeadline (@Vibe.Compute.thm_qw_lab_degrees),
  checkHeadline (@Vibe.Compute.coinStep_eq_mulVec.{0, 0}),
  checkHeadline (@Vibe.Compute.thm_qw_walk_sum_sq.{0, 0}),
  checkHeadline (@Vibe.Compute.thm_qw_unmarked_uniform_fixed.{0, 0}),
  checkHeadline (@Vibe.Compute.thm_qw_unmarked_prob.{0}),
  checkHeadline (@Vibe.Compute.thm_qw_amplitudes_integral.{0}),
  checkHeadline (@Vibe.Compute.thm_qw_two_regular_amplitudes_unit.{0, 0}),
  checkHeadline (@Vibe.Compute.cycleFlip_involutive),
  checkHeadline (@Vibe.Compute.thm_qw_cycle_prob),
  checkHeadline (@Vibe.Compute.thm_qw_off_sector_never_reaches.{0, 0}),
  checkHeadline (@Vibe.Compute.thm_qw_sector_bound.{0, 0}),
  checkHeadline (@Vibe.Compute.thm_qw_line_confined_search_bound.{0, 0, 0}),
  checkHeadline (@Vibe.Compute.thm_qw_bare_u_search_bound.{0, 0, 0})
]

/-- `Vibe.Compute.Resonance` (10 headline theorems). -/
private def manifest_Compute_Resonance : List Unit := [
  checkHeadline (@Vibe.Compute.Resonance.thm_res_lucas_count),
  checkHeadline (@Vibe.Compute.Resonance.thm_res_lit_of_front),
  checkHeadline (@Vibe.Compute.Resonance.thm_res_square_distance),
  checkHeadline (@Vibe.Compute.Resonance.thm_res_square_lucas_front),
  checkHeadline (@Vibe.Compute.Resonance.thm_res_tri_distance),
  checkHeadline (@Vibe.Compute.Resonance.thm_res_tri_lucas_front),
  checkHeadline (@Vibe.Compute.Resonance.thm_res_lucas_base_two_fails),
  checkHeadline (@Vibe.Compute.Resonance.thm_res_uniform_field),
  checkHeadline (@Vibe.Compute.Resonance.thm_res_uniform_mode),
  checkHeadline (@Vibe.Compute.Resonance.thm_res_uniform_period_injective)
]

/-- `Vibe.Compute.Round` (4 headline theorems). -/
private def manifest_Compute_Round : List Unit := [
  checkHeadline (@Vibe.Compute.thm_cmp_round_perm_charge_negation.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_pair_rule_perm),
  checkHeadline (@Vibe.Compute.thm_cmp_recurrence_is_periodic.{0}),
  checkHeadline (@Vibe.Compute.thm_cmp_confined_period.{0})
]

/-- `Vibe.Compute.RuleCensus` (12 headline theorems). -/
private def manifest_Compute_RuleCensus : List Unit := [
  checkHeadline (@Vibe.RuleCensus.gen_rule_census_meta_eq),
  checkHeadline (@Vibe.RuleCensus.thm_rule_census_vacuum_classes),
  checkHeadline (@Vibe.RuleCensus.thm_rule_census_time_reversal),
  checkHeadline (@Vibe.RuleCensus.gen_rule_census_passengers_eq),
  checkHeadline (@Vibe.RuleCensus.thm_rule_census_passengers),
  checkHeadline (@Vibe.RuleCensus.thm_rule_census_sided_closure),
  checkHeadline (@Vibe.RuleCensus.gen_rule_census_closures_eq),
  checkHeadline (@Vibe.RuleCensus.gen_rule_census_cells_eq),
  checkHeadline (@Vibe.RuleCensus.thm_rule_census_cells),
  checkHeadline (@Vibe.RuleCensus.thm_rule_census_blind),
  checkHeadline (@Vibe.RuleCensus.thm_rule_census_wire_cells),
  checkHeadline (@Vibe.RuleCensus.thm_rule_census_wire_tone_equiv)
]

/-- `Vibe.Compute.SecondOrderZ3` (9 headline theorems). -/
private def manifest_Compute_SecondOrderZ3 : List Unit := [
  checkHeadline (@Vibe.Compute.SecondOrderZ3.thm_soz3_time_reversal),
  checkHeadline (@Vibe.Compute.SecondOrderZ3.thm_soz3_step_bijective),
  checkHeadline (@Vibe.Compute.SecondOrderZ3.thm_soz3_slice_pairs_permuted),
  checkHeadline (@Vibe.Compute.SecondOrderZ3.thm_soz3_linear_superposition),
  checkHeadline (@Vibe.Compute.SecondOrderZ3.thm_soz3_square_breaks_superposition),
  checkHeadline (@Vibe.Compute.SecondOrderZ3.thm_soz3_light_cone),
  checkHeadline (@Vibe.Compute.SecondOrderZ3.thm_soz3_front_geodesic_count),
  checkHeadline (@Vibe.Compute.SecondOrderZ3.thm_soz3_front_all_laws),
  checkHeadline (@Vibe.Compute.SecondOrderZ3.thm_soz3_front_simple_graph)
]

/-- `Vibe.Compute.SelectSteer` (13 headline theorems). -/
private def manifest_Compute_SelectSteer : List Unit := [
  checkHeadline (@Vibe.Compute.SelectSteer.thm_select_no_selector_of_pinned.{0}),
  checkHeadline (@Vibe.Compute.SelectSteer.thm_select_pinned_of_moved.{0}),
  checkHeadline (@Vibe.Compute.SelectSteer.thm_select_pinned_of_fixed.{0}),
  checkHeadline (@Vibe.Compute.SelectSteer.thm_select_fixed_cells.{0}),
  checkHeadline (@Vibe.Compute.SelectSteer.thm_select_t4_still.{0}),
  checkHeadline (@Vibe.Compute.SelectSteer.thm_select_t5_free_flight.{0}),
  checkHeadline (@Vibe.Compute.SelectSteer.thm_select_pinned_cells.{0}),
  checkHeadline (@Vibe.Compute.SelectSteer.thm_steer_none_of_occ.{0}),
  checkHeadline (@Vibe.Compute.SelectSteer.thm_steer_none_blind_cells.{0}),
  checkHeadline (@Vibe.Compute.SelectSteer.thm_steer_presence_blind_cells.{0}),
  checkHeadline (@Vibe.Compute.SelectSteer.thm_select_t1_t2_select),
  checkHeadline (@Vibe.Compute.SelectSteer.thm_select_value_presence_t45),
  checkHeadline (@Vibe.Compute.SelectSteer.thm_select_steer_cells.{0})
]

/-- `Vibe.Compute.Selection` (16 headline theorems). -/
private def manifest_Compute_Selection : List Unit := [
  checkHeadline (@Vibe.Selection.thm_sel_lemma_s.{0, 0}),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_s_two_levels.{0}),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_k.{0, 0}),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_k_card.{0, 0}),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_k_attained),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_k_attained_card.{0, 0}),
  checkHeadline (@Vibe.Selection.thm_sel_blind_levels),
  checkHeadline (@Vibe.Selection.thm_sel_trit_levels),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_k_blind_three_seven),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_k_trit_five_seventeen),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_t_injective.{0, 0}),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_t.{0, 0}),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_t_card.{0, 0}),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_t_blind),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_t_bijective.{0, 0}),
  checkHeadline (@Vibe.Selection.thm_sel_lemma_t_attained)
]

/-- `Vibe.Compute.SpeciesTransport` (7 headline theorems). -/
private def manifest_Compute_SpeciesTransport : List Unit := [
  checkHeadline (@Vibe.Compute.thm_species_transport.{0}),
  checkHeadline (@Vibe.Compute.thm_species_pull_back.{0}),
  checkHeadline (@Vibe.Compute.thm_species_output_copy.{0}),
  checkHeadline (@Vibe.Compute.thm_species_no_kleene.{0}),
  checkHeadline (@Vibe.Compute.thm_species_transport_cells),
  checkHeadline (@Vibe.Compute.thm_species_blind_cells),
  checkHeadline (@Vibe.Compute.thm_species_point_mutation.{0})
]

/-- `Vibe.Compute.SpinOneQ2R` (10 headline theorems). -/
private def manifest_Compute_SpinOneQ2R : List Unit := [
  checkHeadline (@Vibe.Compute.thm_q2r_move_local),
  checkHeadline (@Vibe.Compute.q2rSetStep_involutive.{0}),
  checkHeadline (@Vibe.Compute.q2rEnergy_setStep.{0}),
  checkHeadline (@Vibe.Compute.thm_q2r_round_general.{0}),
  checkHeadline (@Vibe.Compute.thm_q2r_round.{0}),
  checkHeadline (@Vibe.Compute.thm_q2r_delta_zero_keeps_d.{0}),
  checkHeadline (@Vibe.Compute.thm_q2r_delta_zero_chiral),
  checkHeadline (@Vibe.Compute.thm_q2r_odd_degree_frozen.{0}),
  checkHeadline (@Vibe.Compute.thm_q2r_vacancy_needs_ratio.{0}),
  checkHeadline (@Vibe.Compute.gen_q2r_move_eq)
]

/-- `Vibe.Compute.ReversibleCounter3434` (11 headline theorems). -/
private def manifest_Compute_ReversibleCounter3434 : List Unit := [
  checkHeadline (@Vibe.Compute.ReversibleCounter3434.gen_counter_line_eq),
  checkHeadline (@Vibe.Compute.ReversibleCounter3434.gen_counter_lines_eq),
  checkHeadline (@Vibe.Compute.ReversibleCounter3434.gen_counter_frames_eq),
  checkHeadline (@Vibe.Compute.ReversibleCounter3434.thm_counter_line_bijective),
  checkHeadline (@Vibe.Compute.ReversibleCounter3434.thm_counter_line_vacuum),
  checkHeadline (@Vibe.Compute.ReversibleCounter3434.thm_counter_line_conserves),
  checkHeadline (@Vibe.Compute.ReversibleCounter3434.thm_counter_line_reflection),
  checkHeadline (@Vibe.Compute.ReversibleCounter3434.thm_counter_frames_antipodal),
  checkHeadline (@Vibe.Compute.ReversibleCounter3434.thm_stream_bijective),
  checkHeadline (@Vibe.Compute.ReversibleCounter3434.thm_partitioned_bijective),
  checkHeadline (@Vibe.Compute.ReversibleCounter3434.thm_counter_urev_bijective)
]

/-- `Vibe.Compute.CounterRay3434` (10 headline theorems). -/
private def manifest_Compute_CounterRay3434 : List Unit := [
  checkHeadline (@Vibe.Compute.CounterRay3434.thm_counter_ray_sparse),
  checkHeadline (@Vibe.Compute.CounterRay3434.thm_counter_ray_beat_sparse),
  checkHeadline (@Vibe.Compute.CounterRay3434.thm_counter_ray_beats_sparse),
  checkHeadline (@Vibe.Compute.CounterRay3434.thm_counter_ray_free),
  checkHeadline (@Vibe.Compute.CounterRay3434.thm_counter_ray_kinematics),
  checkHeadline (@Vibe.Compute.CounterRay3434.thm_counter_ray_shift),
  checkHeadline (@Vibe.Compute.CounterRay3434.thm_counter_ray_inc),
  checkHeadline (@Vibe.Compute.CounterRay3434.thm_counter_ray_dec),
  checkHeadline (@Vibe.Compute.CounterRay3434.thm_counter_ray_idle),
  checkHeadline (@Vibe.Compute.CounterRay3434.thm_counter_ray_zero_test)
]

/-- `Vibe.Compute.BennettCounter3434` (7 headline theorems). -/
private def manifest_Compute_BennettCounter3434 : List Unit := [
  checkHeadline (@Vibe.Compute.BennettCounter3434.gen_bennett_controller_eq),
  checkHeadline (@Vibe.Compute.BennettCounter3434.thm_bennett_reduction),
  checkHeadline (@Vibe.Compute.BennettCounter3434.thm_bennett_ray_cells),
  checkHeadline (@Vibe.Compute.BennettCounter3434.thm_bennett_glued),
  checkHeadline (@Vibe.Compute.BennettCounter3434.thm_bennett_time),
  checkHeadline (@Vibe.Compute.BennettCounter3434.thm_bennett_counter),
  checkHeadline (@Vibe.Compute.BennettCounter3434.thm_bennett_reversal)
]

/-- `Vibe.Compute.CounterUniversality3434` (7 headline theorems). -/
private def manifest_Compute_CounterUniversality3434 : List Unit := [
  checkHeadline (@Vibe.Compute.CounterUniversality3434.gen_counter_compiler_eq),
  checkHeadline (@Vibe.Compute.CounterUniversality3434.thm_universality_step),
  checkHeadline (@Vibe.Compute.CounterUniversality3434.thm_universality_glued),
  checkHeadline (@Vibe.Compute.CounterUniversality3434.thm_universality_honeycomb),
  checkHeadline (@Vibe.Compute.CounterUniversality3434.thm_universality_halting),
  checkHeadline (@Vibe.Compute.CounterUniversality3434.thm_universality_undecidable_of),
  checkHeadline (@Vibe.Compute.CounterUniversality3434.thm_universality_bennett)
]

/-- `Vibe.Compute.Coxeter3434` (7 headline theorems). -/
private def manifest_Compute_Coxeter3434 : List Unit := [
  checkHeadline (@Vibe.Compute.Coxeter3434.thm_coxeter_gen_gram),
  checkHeadline (@Vibe.Compute.Coxeter3434.thm_coxeter_gen_relations),
  checkHeadline (@Vibe.Compute.Coxeter3434.thm_coxeter_tile_det),
  checkHeadline (@Vibe.Compute.Coxeter3434.thm_coxeter_tile_matching),
  checkHeadline (@Vibe.Compute.Coxeter3434.thm_coxeter_round_word),
  checkHeadline (@Vibe.Compute.Coxeter3434.gen_coxeter_commute_eq),
  checkHeadline (@Vibe.Compute.Coxeter3434.gen_coxeter_order_eq)
]

/-- `Vibe.Compute.CoxeterOrbit3434` (5 headline theorems). -/
private def manifest_Compute_CoxeterOrbit3434 : List Unit := [
  checkHeadline (@Vibe.Compute.CoxeterOrbit3434.thm_coxeter_element_infinite_order),
  checkHeadline (@Vibe.Compute.CoxeterOrbit3434.thm_coxeter_dihedral_infinite_order),
  checkHeadline (@Vibe.Compute.CoxeterOrbit3434.thm_coxeter_orbit_injective),
  checkHeadline (@Vibe.Compute.CoxeterOrbit3434.thm_coxeter_orbit_no_invariant_mirror),
  checkHeadline (@Vibe.Compute.CoxeterOrbit3434.thm_coxeter_orbit_meetings_finite)
]

/-- `Vibe.Compute.FiniteInteraction3434` (5 headline theorems). -/
private def manifest_Compute_FiniteInteraction3434 : List Unit := [
  checkHeadline (@Vibe.Compute.FiniteInteraction3434.thm_fi3434_lone_translated),
  checkHeadline (@Vibe.Compute.FiniteInteraction3434.thm_fi3434_occupancy_finite),
  checkHeadline (@Vibe.Compute.FiniteInteraction3434.thm_fi3434_species_cells),
  checkHeadline (@Vibe.Compute.FiniteInteraction3434.thm_fi3434_static_meet_forever),
  checkHeadline (@Vibe.Compute.FiniteInteraction3434.thm_fi3434_static_cells)
]

/-- `Vibe.Compute.LineEmbedding3434` (9 headline theorems). -/
private def manifest_Compute_LineEmbedding3434 : List Unit := [
  checkHeadline (@Vibe.Compute.LineEmbedding3434.thm_line_embedding_pullback.{0, 0}),
  checkHeadline (@Vibe.Compute.LineEmbedding3434.thm_line_embedding_iso),
  checkHeadline (@Vibe.Compute.LineEmbedding3434.thm_line_embedding_round),
  checkHeadline (@Vibe.Compute.LineEmbedding3434.thm_line_embedding_kleene_neg),
  checkHeadline (@Vibe.Compute.LineEmbedding3434.thm_line_embedding_kleene_min_max),
  checkHeadline (@Vibe.Compute.LineEmbedding3434.thm_line_embedding_counter),
  checkHeadline (@Vibe.Compute.LineEmbedding3434.thm_line_embedding_parallel),
  checkHeadline (@Vibe.Compute.LineEmbedding3434.thm_line_embedding_many_lines),
  checkHeadline (@Vibe.Compute.LineEmbedding3434.thm_line_embedding_orientation)
]

/-- `Vibe.Compute.Associative3434` (5 headline theorems). -/
private def manifest_Compute_Associative3434 : List Unit := [
  checkHeadline (@Vibe.Compute.Associative3434.thm_asc_bit_slice_maxdex_exact),
  checkHeadline (@Vibe.Compute.Associative3434.thm_asc_sibdex_hole_skip_exact),
  checkHeadline (@Vibe.Compute.Associative3434.thm_asc_corner_turn_involution_and_match),
  checkHeadline (@Vibe.Compute.Associative3434.thm_asc_hyperbolic_capacity_and_log_diameter),
  checkHeadline (@Vibe.Compute.Associative3434.thm_asc_ternary_bitplane_simd_exact)
]

/-- `Vibe.CanonicalUVRule` (6 headline theorems). -/
private def manifest_CanonicalUVRule : List Unit := [
  checkHeadline (@Vibe.thm_uv_gf3_edge_dual_bijection_and_gauss),
  checkHeadline (@Vibe.thm_uv_os_reflection_positivity_gram_and_semigroup),
  checkHeadline (@Vibe.thm_uv_canonical_limit_bare_and_zeroveto),
  checkHeadline (@Vibe.thm_u3_euclidean_wf4_kills_dim4_lv_tensor),
  checkHeadline (@Vibe.thm_u3_discrete_beat_foliation_allows_dim4_cp_tensor),
  checkHeadline (@Vibe.thm_u3_b41_cusp_screen_leak_exact)
]

/-- `Vibe.FullSymmetryAndMinState` (6 headline theorems). -/
private def manifest_FullSymmetryAndMinState : List Unit := [
  checkHeadline (@Vibe.FullSymmetry.thm_op1_k4_handed_motif_regular_wf4_orbit),
  checkHeadline (@Vibe.FullSymmetry.thm_op1_full_wf4_rule_bijective_equivariant_conservative),
  checkHeadline (@Vibe.FullSymmetry.thm_op2_binary_small_weight_obstructions),
  checkHeadline (@Vibe.FullSymmetry.thm_op2_binary_min_state_full_wf4_rule),
  checkHeadline (@Vibe.FullSymmetry.thm_op2_purely_curved_hyperbolic_rails),
  checkHeadline (@Vibe.FullSymmetry.thm_op5_wf4_isotropic_kari_reduction)
]

/-- `Vibe.Fock.NineRoleState` (4 headline theorems). -/
private def manifest_Fock_NineRoleState : List Unit := [
  checkHeadline (@Vibe.thm_fock9_embed2_isometry_and_compat),
  checkHeadline (@Vibe.thm_fock9_beat_unitary_all_time),
  checkHeadline (@Vibe.thm_fock9_charge_and_role_conservation),
  checkHeadline (@Vibe.thm_fock9_lieb_robinson_and_tcpt)
]

/-- `Vibe.FoundationalKernelClosure` (4 headline theorems). -/
private def manifest_FoundationalKernelClosure : List Unit := [
  checkHeadline (@Vibe.thm_fkc_gateset_su9_lie_rank_80),
  checkHeadline (@Vibe.thm_fkc_uniqueness4d_real_trig_bridge),
  checkHeadline (@Vibe.thm_fkc_coxeter3434_tile_mat5_bridge),
  checkHeadline (@Vibe.thm_fkc_ch5b_cayley_herglotz_no_embedded_bic)
]

/-- `Vibe.BornAndZeno` (6 headline theorems). -/
private def manifest_BornAndZeno : List Unit := [
  checkHeadline (@Vibe.thm_bz_envariance_unique_uniform_weight),
  checkHeadline (@Vibe.thm_bz_fine_grained_rational_born_rule),
  checkHeadline (@Vibe.thm_bz_finite_n_frequency_concentration),
  checkHeadline (@Vibe.thm_bz_quantum_zeno_freezing_bound),
  checkHeadline (@Vibe.thm_bz_chsh_classical_cap_and_shared_past_bound),
  checkHeadline (@Vibe.thm_bz_counting_vs_born_divergence)
]

/-- `Vibe.MultiBodyPersistence3434` (6 headline theorems). -/
private def manifest_MultiBodyPersistence3434 : List Unit := [
  checkHeadline (@Vibe.MultiBodyPersistence.thm_mbp_hyperbolic_ballistic_dilution_bound),
  checkHeadline (@Vibe.MultiBodyPersistence.thm_mbp_active_building_open_sink_necessity),
  checkHeadline (@Vibe.MultiBodyPersistence.thm_mbp_c_odd_value_arrow_equilibrium_zero),
  checkHeadline (@Vibe.MultiBodyPersistence.thm_mbp_nonamenable_boundary_dominance),
  checkHeadline (@Vibe.MultiBodyPersistence.thm_mbp_hierarchical_macro_micro_viability),
  checkHeadline (@Vibe.MultiBodyPersistence.thm_mbp_multibody_conservation_on_3434)
]

/-- `Vibe.TracklessAndSpectralClosure` (6 headline theorems). -/
private def manifest_TracklessAndSpectralClosure : List Unit := [
  checkHeadline (@Vibe.TracklessSpectral.thm_tsc_trackless_simulation_contract),
  checkHeadline (@Vibe.TracklessSpectral.thm_tsc_spectral_quadratic_survivor_test),
  checkHeadline (@Vibe.TracklessSpectral.thm_tsc_two_pda_horosphere_contour),
  checkHeadline (@Vibe.TracklessSpectral.thm_tsc_honeycomb_t4_t5_and_antipodal_lines),
  checkHeadline (@Vibe.TracklessSpectral.thm_tsc_open_models_structural_closure),
  checkHeadline (@Vibe.TracklessSpectral.thm_tsc_bare_u_q3c_and_q4_bounds)
]

/-- `Vibe.StandardModelPrecision` (6 headline theorems). -/
private def manifest_StandardModelPrecision : List Unit := [
  checkHeadline (@Vibe.thm_smp_d4_symanzik_o_a4_isotropy),
  checkHeadline (@Vibe.thm_smp_qed_ward_and_charge_quantization),
  checkHeadline (@Vibe.thm_smp_ew_custodial_and_delta_r_bounds),
  checkHeadline (@Vibe.thm_smp_fcnc_gim_cancellation),
  checkHeadline (@Vibe.thm_smp_proton_ps_vs_so10_stability),
  checkHeadline (@Vibe.thm_smp_d4_tadpole_and_zv_za_identities)
]

/-- `Vibe.FlavorAndHiggsClosure` (6 headline theorems). -/
private def manifest_FlavorAndHiggsClosure : List Unit := [
  checkHeadline (@Vibe.thm_fhc_cabibbo_diagonal_wall_and_offdiag_gst),
  checkHeadline (@Vibe.thm_fhc_koide_two_thirds_and_2pp_splitting),
  checkHeadline (@Vibe.thm_fhc_dilute_ustar_z3_dephasing_and_radion),
  checkHeadline (@Vibe.thm_fhc_so10_higgs_hessian_psd_certificate),
  checkHeadline (@Vibe.thm_fhc_sakharov_equilibrium_and_nb_theta),
  checkHeadline (@Vibe.thm_fhc_dynamical_spin_statistics_wp1_bridge)
]

/-- `Vibe.LorentzYMUnimodularCC` (6 headline theorems). -/
private def manifest_LorentzYMUnimodularCC : List Unit := [
  checkHeadline (@Vibe.LorentzYMUnimodularCC.thm_lyc_random_foliation_wf4_cancels_cp_mean),
  checkHeadline (@Vibe.LorentzYMUnimodularCC.thm_lyc_euclidean_os_wick_isotropic_dispersion),
  checkHeadline (@Vibe.LorentzYMUnimodularCC.thm_lyc_d4_polymer_cluster_and_rg_contraction),
  checkHeadline (@Vibe.LorentzYMUnimodularCC.thm_lyc_d4_string_tension_and_os_gap_positivity),
  checkHeadline (@Vibe.LorentzYMUnimodularCC.thm_lyc_unimodular_24cell_ewsb_cc_decoupling),
  checkHeadline (@Vibe.LorentzYMUnimodularCC.thm_lyc_kaloper_padilla_sequestering_identity)
]

/-- `Vibe.UVFlavorExperience` (6 headline theorems). -/
private def manifest_UVFlavorExperience : List Unit := [
  checkHeadline (@Vibe.UVFlavorExperience.thm_ufe_d4_non_self_duality_and_scheme_spread),
  checkHeadline (@Vibe.UVFlavorExperience.thm_ufe_asymptotic_safety_fixed_point_bounds),
  checkHeadline (@Vibe.UVFlavorExperience.thm_ufe_offdiag_gst_clears_cabibbo_wall),
  checkHeadline (@Vibe.UVFlavorExperience.thm_ufe_flavor_parameter_counting_lower_bound),
  checkHeadline (@Vibe.UVFlavorExperience.thm_ufe_phenomenal_independence_no_go),
  checkHeadline (@Vibe.UVFlavorExperience.thm_ufe_valence_bridge_invariants_from_base)
]

/-- `Vibe.LorentzBoost` (6 headline theorems). -/
private def manifest_LorentzBoost : List Unit := [
  checkHeadline (@Vibe.LorentzBoost.thm_lb_lorentz_boost_group_and_dispersion_invariance),
  checkHeadline (@Vibe.LorentzBoost.thm_lb_d4_vs_z4_anisotropy_separation),
  checkHeadline (@Vibe.LorentzBoost.thm_lb_cayley_unitary_temporal_dispersion_bound),
  checkHeadline (@Vibe.LorentzBoost.thm_lb_yoshida_fourth_order_unitary_closure),
  checkHeadline (@Vibe.LorentzBoost.thm_lb_astrophysical_grb_lv_margin),
  checkHeadline (@Vibe.LorentzBoost.thm_lb_discrete_lattice_boost_obstruction)
]

/-- `Vibe.YMSymanzikMC` (6 headline theorems). -/
private def manifest_YMSymanzikMC : List Unit := [
  checkHeadline (@Vibe.YMSymanzikMC.thm_ymc_d4_triangular_combinatorics_and_action_norm),
  checkHeadline (@Vibe.YMSymanzikMC.thm_ymc_su2_quaternion_and_cabibbo_marinari_overrelax),
  checkHeadline (@Vibe.YMSymanzikMC.thm_ymc_creutz_ratio_perimeter_corner_cancellation),
  checkHeadline (@Vibe.YMSymanzikMC.thm_ymc_two_loop_asymptotic_scaling_and_rg_invariance),
  checkHeadline (@Vibe.YMSymanzikMC.thm_ymc_d4_vs_z4_propagator_symanzik_isotropy),
  checkHeadline (@Vibe.YMSymanzikMC.thm_ymc_clay_continuum_gap_scope_boundary)
]

/-- `Vibe.BareCoupling` (6 headline theorems). -/
private def manifest_BareCoupling : List Unit := [
  checkHeadline (@Vibe.BareCoupling.thm_bc_scheme_conversion_lambda_invariance),
  checkHeadline (@Vibe.BareCoupling.thm_bc_tadpole_improvement_mean_field),
  checkHeadline (@Vibe.BareCoupling.thm_bc_rg_scale_sensitivity_and_unification_closure),
  checkHeadline (@Vibe.BareCoupling.thm_bc_d4_brillouin_positivity_and_coercivity),
  checkHeadline (@Vibe.BareCoupling.thm_bc_look_elsewhere_pigeonhole_coverage),
  checkHeadline (@Vibe.BareCoupling.thm_bc_honest_scheme_dependence_closure)
]

/-- `Vibe.DynamicalCC` (6 headline theorems). -/
private def manifest_DynamicalCC : List Unit := [
  checkHeadline (@Vibe.DynamicalCC.thm_dcc_multi_transition_radiative_sequestration),
  checkHeadline (@Vibe.DynamicalCC.thm_dcc_ckn_holographic_uv_ir_bound),
  checkHeadline (@Vibe.DynamicalCC.thm_dcc_padmanabhan_equipartition_and_3434_scaling),
  checkHeadline (@Vibe.DynamicalCC.thm_dcc_hyperbolic_cheeger_isoperimetric_residual),
  checkHeadline (@Vibe.DynamicalCC.thm_dcc_horizon_entropy_and_hierarchy_bounds),
  checkHeadline (@Vibe.DynamicalCC.thm_dcc_weinberg_nogo_and_tier_c_boundary)
]

/-- `Vibe.DiscreteFlavor` (6 headline theorems). -/
private def manifest_DiscreteFlavor : List Unit := [
  checkHeadline (@Vibe.DiscreteFlavor.thm_df_jarlskog_rephasing_and_real_nogo),
  checkHeadline (@Vibe.DiscreteFlavor.thm_df_wolfenstein_unitarity_and_pdg_bracket),
  checkHeadline (@Vibe.DiscreteFlavor.thm_df_zeta18_cyclotomic_cp_phase),
  checkHeadline (@Vibe.DiscreteFlavor.thm_df_nni_cabibbo_interference_sum_rule),
  checkHeadline (@Vibe.DiscreteFlavor.thm_df_tbm_obstruction_and_cabibbo_reactor_sum_rule),
  checkHeadline (@Vibe.DiscreteFlavor.thm_df_parameter_compression_and_moduli_audit)
]

/-- `Vibe.EmpiricalValence` (6 headline theorems). -/
private def manifest_EmpiricalValence : List Unit := [
  checkHeadline (@Vibe.EmpiricalValence.thm_ev_three_axis_orthogonal_dissociation),
  checkHeadline (@Vibe.EmpiricalValence.thm_ev_factorial_double_dissociation_identifiability),
  checkHeadline (@Vibe.EmpiricalValence.thm_ev_neyman_pearson_chebyshev_power_bound),
  checkHeadline (@Vibe.EmpiricalValence.thm_ev_signed_valence_c_odd_confound_cancellation),
  checkHeadline (@Vibe.EmpiricalValence.thm_ev_pci_valence_orthogonal_projection),
  checkHeadline (@Vibe.EmpiricalValence.thm_ev_falsifiability_and_hard_problem_boundary)
]

/-- `Vibe.LorentzPoincare` (6 headline theorems). -/
private def manifest_LorentzPoincare : List Unit := [
  checkHeadline (@Vibe.LorentzPoincare.thm_lp_symanzik_nnn_isotropic_cancellation),
  checkHeadline (@Vibe.LorentzPoincare.thm_lp_discrete_poincare_algebra_closure),
  checkHeadline (@Vibe.LorentzPoincare.thm_lp_relativistic_clock_time_dilation_exact),
  checkHeadline (@Vibe.LorentzPoincare.thm_lp_causal_poisson_sprinkling_isotropy),
  checkHeadline (@Vibe.LorentzPoincare.thm_lp_grb_o6_suppression_bound),
  checkHeadline (@Vibe.LorentzPoincare.thm_lp_tier_c_fixed_lattice_nogo_boundary)
]

/-- `Vibe.YMContinuumReduction` (6 headline theorems). -/
private def manifest_YMContinuumReduction : List Unit := [
  checkHeadline (@Vibe.YMContinuumReduction.thm_ymr_d4_reflection_positivity),
  checkHeadline (@Vibe.YMContinuumReduction.thm_ymr_d4_symanzik_tree_rotational_cancellation),
  checkHeadline (@Vibe.YMContinuumReduction.thm_ymr_tomboulis_peierls_vortex_mass_gap_propagation),
  checkHeadline (@Vibe.YMContinuumReduction.thm_ymr_wilson_flow_monotonicity_and_scale),
  checkHeadline (@Vibe.YMContinuumReduction.thm_ymr_continuum_extrapolation_error_bound),
  checkHeadline (@Vibe.YMContinuumReduction.thm_ymr_clay_millennium_honest_boundary)
]

/-- `Vibe.D4PerturbationCoupling` (6 headline theorems). -/
private def manifest_D4PerturbationCoupling : List Unit := [
  checkHeadline (@Vibe.D4PerturbationCoupling.thm_d4p_one_loop_lambda_decomposition),
  checkHeadline (@Vibe.D4PerturbationCoupling.thm_d4p_two_loop_alpha_em_sensitivity),
  checkHeadline (@Vibe.D4PerturbationCoupling.thm_d4p_scheme_transformation_covariance),
  checkHeadline (@Vibe.D4PerturbationCoupling.thm_d4p_heat_kernel_seeley_dewitt_ratio),
  checkHeadline (@Vibe.D4PerturbationCoupling.thm_d4p_zero_parameter_falsification_criterion),
  checkHeadline (@Vibe.D4PerturbationCoupling.thm_d4p_irreducible_coupling_parameter_theorem)
]

/-- `Vibe.CosmoBackreaction` (6 headline theorems). -/
private def manifest_CosmoBackreaction : List Unit := [
  checkHeadline (@Vibe.CosmoBackreaction.thm_cb_inhomogeneous_radiation_decay),
  checkHeadline (@Vibe.CosmoBackreaction.thm_cb_unimodular_covariant_conservation_split),
  checkHeadline (@Vibe.CosmoBackreaction.thm_cb_holographic_cheeger_eos),
  checkHeadline (@Vibe.CosmoBackreaction.thm_cb_holographic_tracking_ratio),
  checkHeadline (@Vibe.CosmoBackreaction.thm_cb_weinberg_structure_bound),
  checkHeadline (@Vibe.CosmoBackreaction.thm_cb_why_now_honest_decomposition)
]

/-- `Vibe.YukawaHierarchy` (6 headline theorems). -/
private def manifest_YukawaHierarchy : List Unit := [
  checkHeadline (@Vibe.YukawaHierarchy.thm_yh_hyperbolic_geodesic_suppression),
  checkHeadline (@Vibe.YukawaHierarchy.thm_yh_georgi_jarlskog_gut_ratios),
  checkHeadline (@Vibe.YukawaHierarchy.thm_yh_koide_invariant_exact),
  checkHeadline (@Vibe.YukawaHierarchy.thm_yh_type1_seesaw_suppression),
  checkHeadline (@Vibe.YukawaHierarchy.thm_yh_froggatt_nielsen_scaling_identities),
  checkHeadline (@Vibe.YukawaHierarchy.thm_yh_parameter_compression_honest_accounting)
]

/-- `Vibe.QualiaIndependence` (6 headline theorems). -/
private def manifest_QualiaIndependence : List Unit := [
  checkHeadline (@Vibe.QualiaIndependence.thm_qi_structural_isomorphism_preserves_physics),
  checkHeadline (@Vibe.QualiaIndependence.thm_qi_inverted_qualia_model_existence),
  checkHeadline (@Vibe.QualiaIndependence.thm_qi_zombie_model_existence),
  checkHeadline (@Vibe.QualiaIndependence.thm_qi_hard_problem_independence_theorem),
  checkHeadline (@Vibe.QualiaIndependence.thm_qi_bridge_axiom_uniqueness_under_calibration),
  checkHeadline (@Vibe.QualiaIndependence.thm_qi_empirical_pci_valence_orthogonality)
]

/-- `Vibe.SpectralAlgebraicity` (6 headline theorems). -/
private def manifest_SpectralAlgebraicity : List Unit := [
  checkHeadline (@Vibe.SpectralAlgebraicity.thm_sp_gamma24_racg_commutation_structure),
  checkHeadline (@Vibe.SpectralAlgebraicity.thm_sp_tits_cartier_foata_normal_form_step),
  checkHeadline (@Vibe.SpectralAlgebraicity.thm_sp_variational_finite_subgraph_rayleigh_lift),
  checkHeadline (@Vibe.SpectralAlgebraicity.thm_sp_weighted_schur_nagnibeda_upper_certificate),
  checkHeadline (@Vibe.SpectralAlgebraicity.thm_sp_quadratic_survivor_exclusion_criterion),
  checkHeadline (@Vibe.SpectralAlgebraicity.thm_sp_tier_c_transcendence_and_algebraicity_boundary)
]

/-- `Vibe.CurvedHoneycombBridge` (6 headline theorems). -/
private def manifest_CurvedHoneycombBridge : List Unit := [
  checkHeadline (@Vibe.CurvedHoneycombBridge.thm_ch_curved_honeycomb_shells_and_o41_norm),
  checkHeadline (@Vibe.CurvedHoneycombBridge.thm_ch_flat_d4_vs_curved_3434_key6_divergence),
  checkHeadline (@Vibe.CurvedHoneycombBridge.thm_ch_hyperbolic_boundary_dominance_and_escape),
  checkHeadline (@Vibe.CurvedHoneycombBridge.thm_ch_tree_mps_svd_truncation_and_wf4_invariance),
  checkHeadline (@Vibe.CurvedHoneycombBridge.thm_ch_unified_gf3_gauss_commutation),
  checkHeadline (@Vibe.CurvedHoneycombBridge.thm_ch_curved_continuum_qft_tier_c_honest_boundary)
]

/-- `Vibe.NonlinearGravityGR` (6 headline theorems). -/
private def manifest_NonlinearGravityGR : List Unit := [
  checkHeadline (@Vibe.NonlinearGravityGR.thm_gr_d4_regge_diffeo_and_curved_scaling),
  checkHeadline (@Vibe.NonlinearGravityGR.thm_gr_bahr_dittrich_rg_contraction),
  checkHeadline (@Vibe.NonlinearGravityGR.thm_gr_one_loop_ward_mass_protection),
  checkHeadline (@Vibe.NonlinearGravityGR.thm_gr_1pn_gw_and_buchdahl_bounds),
  checkHeadline (@Vibe.NonlinearGravityGR.thm_gr_hawking_and_sen_106_45_entropy),
  checkHeadline (@Vibe.NonlinearGravityGR.thm_gr_page_unitarity_and_tier_c_boundary)
]

/-- `Vibe.CosmoDarkSector` (6 headline theorems). -/
private def manifest_CosmoDarkSector : List Unit := [
  checkHeadline (@Vibe.CosmoDarkSector.thm_cd_thawing_quintessence_sign),
  checkHeadline (@Vibe.CosmoDarkSector.thm_cd_interacting_conservation_and_phantom_crossing),
  checkHeadline (@Vibe.CosmoDarkSector.thm_cd_inelastic_dm_recoil_threshold),
  checkHeadline (@Vibe.CosmoDarkSector.thm_cd_thermal_freezeout_and_bullet_bound),
  checkHeadline (@Vibe.CosmoDarkSector.thm_cd_omega_log_steinberg_bracket),
  checkHeadline (@Vibe.CosmoDarkSector.thm_cd_tier_c_cosmo_boundary)
]

/-- `Vibe.DynSMGAndQCD` (6 headline theorems). -/
private def manifest_DynSMGAndQCD : List Unit := [
  checkHeadline (@Vibe.DynSMGAndQCD.thm_sq_smg_su2_gauge_invariance_and_zero_condensate),
  checkHeadline (@Vibe.DynSMGAndQCD.thm_sq_hmc_symplectic_reversibility_and_detailed_balance),
  checkHeadline (@Vibe.DynSMGAndQCD.thm_sq_staggered_dirac_positivity_and_cg_uniqueness),
  checkHeadline (@Vibe.DynSMGAndQCD.thm_sq_gmor_and_luscher_string_scaling),
  checkHeadline (@Vibe.DynSMGAndQCD.thm_sq_deuteron_coupled_channel_binding_vs_dineutron),
  checkHeadline (@Vibe.DynSMGAndQCD.thm_sq_tier_c_continuum_qcd_and_ab_initio_nuclei_boundary)
]

/-- `Vibe.ModularFlavorHiggs` (6 headline theorems). -/
private def manifest_ModularFlavorHiggs : List Unit := [
  checkHeadline (@Vibe.ModularFlavorHiggs.thm_mf_eisenstein_modular_fixed_point),
  checkHeadline (@Vibe.ModularFlavorHiggs.thm_mf_zero_mode_overlap_and_mdl_elimination),
  checkHeadline (@Vibe.ModularFlavorHiggs.thm_mf_cw_radion_mexican_hat_stability),
  checkHeadline (@Vibe.ModularFlavorHiggs.thm_mf_nelson_barr_det_and_radiative_edm_bound),
  checkHeadline (@Vibe.ModularFlavorHiggs.thm_mf_sakharov_unitary_negative_controls),
  checkHeadline (@Vibe.ModularFlavorHiggs.thm_mf_tier_c_honest_boundary)
]

/-- `Vibe.BellVacuumAtomic` (6 headline theorems). -/
private def manifest_BellVacuumAtomic : List Unit := [
  checkHeadline (@Vibe.BellVacuumAtomic.thm_bv_eberhard_garg_mermin_thresholds),
  checkHeadline (@Vibe.BellVacuumAtomic.thm_bv_no_signaling_local_unitaries),
  checkHeadline (@Vibe.BellVacuumAtomic.thm_bv_vacuum_entanglement_and_area_law),
  checkHeadline (@Vibe.BellVacuumAtomic.thm_bv_quantum_darwinism_redundancy),
  checkHeadline (@Vibe.BellVacuumAtomic.thm_bv_hydrogen_virial_fine_structure_and_h2_exchange),
  checkHeadline (@Vibe.BellVacuumAtomic.thm_bv_born_posited_and_many_electron_tier_c_boundary)
]

/-- `Vibe.InducedUVAndQualia` (6 headline theorems). -/
private def manifest_InducedUVAndQualia : List Unit := [
  checkHeadline (@Vibe.InducedUVAndQualia.thm_iq_induced_uv_stiffness_and_regulator_sensitivity),
  checkHeadline (@Vibe.InducedUVAndQualia.thm_iq_wf4_coherent_cp_cancellation_and_zero_variance),
  checkHeadline (@Vibe.InducedUVAndQualia.thm_iq_tomboulis_mk_decimation_monotonicity),
  checkHeadline (@Vibe.InducedUVAndQualia.thm_iq_z9_qualia_orthogonal_decomposition),
  checkHeadline (@Vibe.InducedUVAndQualia.thm_iq_slice12_petz_flm_threshold),
  checkHeadline (@Vibe.InducedUVAndQualia.thm_iq_tier_c_irreducible_boundaries_synthesis)
]

/-- `Vibe.MultiscaleHierarchies` (8 headline theorems). -/
private def manifest_MultiscaleHierarchies : List Unit := [
  checkHeadline (@Vibe.Multiscale.thm_ms_rg_tower_error_composition),
  checkHeadline (@Vibe.Multiscale.thm_ms_causal_emergence_and_downward_compatibilism),
  checkHeadline (@Vibe.Multiscale.thm_ms_autopoietic_markov_blanket_open_sink),
  checkHeadline (@Vibe.Multiscale.thm_ms_encapsulated_hoisting_nonassoc_and_escrow),
  checkHeadline (@Vibe.Multiscale.thm_ms_hyperbolic_binding_vs_euclidean_horizon),
  checkHeadline (@Vibe.Multiscale.thm_ms_bandwidth_cap_forces_polycentric_federation),
  checkHeadline (@Vibe.Multiscale.thm_ms_maximal_architecture_bounds),
  checkHeadline (@Vibe.Multiscale.thm_ms_epistemic_tier_and_qualia_quarantine)
]

/-- `Vibe.BareUMultiBodySpin1` (6 headline theorems). -/
private def manifest_BareUMultiBodySpin1 : List Unit := [
  checkHeadline (@Vibe.BareUMultiBodySpin1.thm_bu_line_parity_transverse_obstruction),
  checkHeadline (@Vibe.BareUMultiBodySpin1.thm_bu_mpair_cross_line_scattering_defect),
  checkHeadline (@Vibe.BareUMultiBodySpin1.thm_bu_k3_k4_chiral_cluster_norm_bounds),
  checkHeadline (@Vibe.BareUMultiBodySpin1.thm_bu_feshbach_resonance_width_positivity),
  checkHeadline (@Vibe.BareUMultiBodySpin1.thm_bu_dynamical_link_minimal_extension),
  checkHeadline (@Vibe.BareUMultiBodySpin1.thm_bu_tier_c_spin1_and_bound_state_boundary)
]

/-- `Vibe.SpectralBlockMassGap` (6 headline theorems). -/
private def manifest_SpectralBlockMassGap : List Unit := [
  checkHeadline (@Vibe.SpectralBlockMassGap.thm_sbm_degree4_algebraic_root_exclusion),
  checkHeadline (@Vibe.SpectralBlockMassGap.thm_sbm_nested_schur_and_rayleigh_contraction),
  checkHeadline (@Vibe.SpectralBlockMassGap.thm_sbm_two_plaquette_block_dobrushin_lift),
  checkHeadline (@Vibe.SpectralBlockMassGap.thm_sbm_su2_su3_block_threshold_improvement),
  checkHeadline (@Vibe.SpectralBlockMassGap.thm_sbm_nonplaquette_peierls_loop_envelope),
  checkHeadline (@Vibe.SpectralBlockMassGap.thm_sbm_tier_c_clay_continuum_and_rho_boundary)
]

/-- `Vibe.LorentzCurvedQFTUV` (6 headline theorems). -/
private def manifest_LorentzCurvedQFTUV : List Unit := [
  checkHeadline (@Vibe.LorentzCurvedQFTUV.thm_lqu_coherent_wf4_foliation_dispersion_o6),
  checkHeadline (@Vibe.LorentzCurvedQFTUV.thm_lqu_minkowski_boost_commutator_closure),
  checkHeadline (@Vibe.LorentzCurvedQFTUV.thm_lqu_curved_phi4_cluster_correlation_decay),
  checkHeadline (@Vibe.LorentzCurvedQFTUV.thm_lqu_curved_qlm_four_point_ward_identity),
  checkHeadline (@Vibe.LorentzCurvedQFTUV.thm_lqu_d4_induced_stiffness_regulator_map),
  checkHeadline (@Vibe.LorentzCurvedQFTUV.thm_lqu_tier_c_lorentz_curved_qft_uv_boundary)
]

/-- `Vibe.NonlinearReggeEvaporation` (6 headline theorems). -/
private def manifest_NonlinearReggeEvaporation : List Unit := [
  checkHeadline (@Vibe.NonlinearReggeEvaporation.thm_nre_multilevel_schur_rg_semigroup),
  checkHeadline (@Vibe.NonlinearReggeEvaporation.thm_nre_discrete_regge_bianchi_and_einstein),
  checkHeadline (@Vibe.NonlinearReggeEvaporation.thm_nre_schwarzschild_flrw_deficit_convergence),
  checkHeadline (@Vibe.NonlinearReggeEvaporation.thm_nre_stabilizer_breaking_18_of_23_witness),
  checkHeadline (@Vibe.NonlinearReggeEvaporation.thm_nre_code_preserving_symplectic_page_curve),
  checkHeadline (@Vibe.NonlinearReggeEvaporation.thm_nre_tier_c_quantum_gravity_evaporation_boundary)
]

/-- `Vibe.BaryogenesisNeutrinoSMG` (6 headline theorems). -/
private def manifest_BaryogenesisNeutrinoSMG : List Unit := [
  checkHeadline (@Vibe.BaryogenesisNeutrinoSMG.thm_bns_sakharov_boltzmann_quench_positivity),
  checkHeadline (@Vibe.BaryogenesisNeutrinoSMG.thm_bns_local_domain_asymmetry_with_global_q0),
  checkHeadline (@Vibe.BaryogenesisNeutrinoSMG.thm_bns_modular_a4_seesaw_neutrino_ordering),
  checkHeadline (@Vibe.BaryogenesisNeutrinoSMG.thm_bns_neutrinoless_double_beta_mbb_bounds),
  checkHeadline (@Vibe.BaryogenesisNeutrinoSMG.thm_bns_d4_qcd_finite_volume_and_smg_gap),
  checkHeadline (@Vibe.BaryogenesisNeutrinoSMG.thm_bns_tier_c_flavor_higgs_and_smg_boundary)
]

/-- `Vibe.InflationDarkMatterCosmo` (6 headline theorems). -/
private def manifest_InflationDarkMatterCosmo : List Unit := [
  checkHeadline (@Vibe.InflationDarkMatterCosmo.thm_idc_cusp_slow_roll_ns_and_r_bounds),
  checkHeadline (@Vibe.InflationDarkMatterCosmo.thm_idc_steinberg_cmb_fisher_amplitude_ceiling),
  checkHeadline (@Vibe.InflationDarkMatterCosmo.thm_idc_z3_2tr_dark_matter_multiplet_stability),
  checkHeadline (@Vibe.InflationDarkMatterCosmo.thm_idc_thermal_relic_lhc_lz_xlzd_window),
  checkHeadline (@Vibe.InflationDarkMatterCosmo.thm_idc_unimodular_lambda_and_past_entropy_arrow),
  checkHeadline (@Vibe.InflationDarkMatterCosmo.thm_idc_tier_c_primordial_origin_boundary)
]

/-- `Vibe.ManyElectronBCSHydro` (6 headline theorems). -/
private def manifest_ManyElectronBCSHydro : List Unit := [
  checkHeadline (@Vibe.ManyElectronBCSHydro.thm_mbh_hartree_fock_variational_energy_bound),
  checkHeadline (@Vibe.ManyElectronBCSHydro.thm_mbh_pauli_exclusion_shell_filling_z1_to_10),
  checkHeadline (@Vibe.ManyElectronBCSHydro.thm_mbh_covalent_dissociation_morse_stability),
  checkHeadline (@Vibe.ManyElectronBCSHydro.thm_mbh_bcs_bogoliubov_gap_and_cooper_pairing),
  checkHeadline (@Vibe.ManyElectronBCSHydro.thm_mbh_d4_isotropic_navier_stokes_stress_o4),
  checkHeadline (@Vibe.ManyElectronBCSHydro.thm_mbh_tier_c_strongly_correlated_matter_boundary)
]

/-- `Vibe.BornWaveguideHardwareClosure` (6 headline theorems). -/
private def manifest_BornWaveguideHardwareClosure : List Unit := [
  checkHeadline (@Vibe.BornWaveguideHardwareClosure.thm_bwh_dressed_waveguide_eberhard_threshold),
  checkHeadline (@Vibe.BornWaveguideHardwareClosure.thm_bwh_gleason_additivity_forces_born_q2),
  checkHeadline (@Vibe.BornWaveguideHardwareClosure.thm_bwh_ba137_slice12_native_ms_gate_budget),
  checkHeadline (@Vibe.BornWaveguideHardwareClosure.thm_bwh_pci_valence_blinded_power_guarantee),
  checkHeadline (@Vibe.BornWaveguideHardwareClosure.thm_bwh_global_epistemic_status_partition),
  checkHeadline (@Vibe.BornWaveguideHardwareClosure.thm_bwh_tier_c_irreducible_scientific_boundaries)
]

/-- `Vibe.ExperientialUnityBoundary` (8 headline theorems). -/
private def manifest_ExperientialUnityBoundary : List Unit := [
  checkHeadline (@Vibe.ExperientialUnityBoundary.thm_eub_quantum_laminarity_from_ssa.{0}),
  checkHeadline (@Vibe.ExperientialUnityBoundary.thm_eub_quantum_markov_blanket_petz_bound.{0, 0, 0}),
  checkHeadline (@Vibe.ExperientialUnityBoundary.thm_eub_branch_resolved_unity_and_darwinism),
  checkHeadline (@Vibe.ExperientialUnityBoundary.thm_eub_graded_unity_split_brain_and_nesting),
  checkHeadline (@Vibe.ExperientialUnityBoundary.thm_eub_hyperbolic_boundary_dominance_and_escape),
  checkHeadline (@Vibe.ExperientialUnityBoundary.thm_eub_unitary_commutant_escape_and_persistence),
  checkHeadline (@Vibe.ExperientialUnityBoundary.thm_eub_bare_u_dynamical_dichotomy),
  checkHeadline (@Vibe.ExperientialUnityBoundary.thm_eub_observer_independence_and_axiom_e_boundary.{0, 0})
]

/-- `Vibe.DynamicalQECAndGaugeClosure` (8 headline theorems). -/
private def manifest_DynamicalQECAndGaugeClosure : List Unit := [
  checkHeadline (@Vibe.DynamicalQECAndGaugeClosure.thm_dqg_full_8layer_stabilizer_classification),
  checkHeadline (@Vibe.DynamicalQECAndGaugeClosure.thm_dqg_minimal_wf4_symplectic_code_cycle),
  checkHeadline (@Vibe.DynamicalQECAndGaugeClosure.thm_dqg_k_ge_3_and_finite_density_bare_u_obstruction),
  checkHeadline (@Vibe.DynamicalQECAndGaugeClosure.thm_dqg_multi_plaquette_gf3_gauge_calculus),
  checkHeadline (@Vibe.DynamicalQECAndGaugeClosure.thm_dqg_three_tier_gauge_dichotomy),
  checkHeadline (@Vibe.DynamicalQECAndGaugeClosure.thm_dqg_primitive_flux_vacuum_selection),
  checkHeadline (@Vibe.DynamicalQECAndGaugeClosure.thm_dqg_coupled_4d_regge_matter_backreaction),
  checkHeadline (@Vibe.DynamicalQECAndGaugeClosure.thm_dqg_master_open_problem_completeness)
]

/-- `Vibe.DynamicalQuantumLinkQCA` (6 headline theorems). -/
private def manifest_DynamicalQuantumLinkQCA : List Unit := [
  checkHeadline (@Vibe.DynamicalQuantumLinkQCA.thm_dql_su2_rishon_algebra_and_covariance),
  checkHeadline (@Vibe.DynamicalQuantumLinkQCA.thm_dql_nonabelian_q8_gauss_covariance),
  checkHeadline (@Vibe.DynamicalQuantumLinkQCA.thm_dql_matter_to_gauge_backreaction_and_parity_lift),
  checkHeadline (@Vibe.DynamicalQuantumLinkQCA.thm_dql_dynamical_flux_tube_confinement_bound),
  checkHeadline (@Vibe.DynamicalQuantumLinkQCA.thm_dql_emergent_confinement_eberhard_garg_mermin),
  checkHeadline (@Vibe.DynamicalQuantumLinkQCA.thm_dql_tier_c_continuum_ks_boundary)
]

/-- `Vibe.RelativisticDiracAndBoundaryQEC` (6 headline theorems). -/
private def manifest_RelativisticDiracAndBoundaryQEC : List Unit := [
  checkHeadline (@Vibe.RelativisticDiracAndBoundaryQEC.thm_rdq_palindromic_d4_dirac_speed_lock),
  checkHeadline (@Vibe.RelativisticDiracAndBoundaryQEC.thm_rdq_pt_symmetry_and_d4_fourth_order_lorentz_clearance),
  checkHeadline (@Vibe.RelativisticDiracAndBoundaryQEC.thm_rdq_unitary_purity_conservation_and_sink_necessity),
  checkHeadline (@Vibe.RelativisticDiracAndBoundaryQEC.thm_rdq_autonomous_4d_peierls_qec_survival),
  checkHeadline (@Vibe.RelativisticDiracAndBoundaryQEC.thm_rdq_gaussian_ssa_and_anesthesia_fission_estimator),
  checkHeadline (@Vibe.RelativisticDiracAndBoundaryQEC.thm_rdq_tier_c_lorentz_bath_and_empirical_boundary)
]

/-- `Vibe.TractableFrontiersClosure` (6 headline theorems). -/
private def manifest_TractableFrontiersClosure : List Unit := [
  checkHeadline (@Vibe.TractableFrontiersClosure.thm_tfc_d4_octahedral_cluster_block_mass_gap),
  checkHeadline (@Vibe.TractableFrontiersClosure.thm_tfc_pseudo_dirac_majorana_dm_lz_survival),
  checkHeadline (@Vibe.TractableFrontiersClosure.thm_tfc_two_loop_gut_threshold_and_proton_window),
  checkHeadline (@Vibe.TractableFrontiersClosure.thm_tfc_modular_a4_tm1_pmns_and_gst_ckm_sum_rules),
  checkHeadline (@Vibe.TractableFrontiersClosure.thm_tfc_dsi_cmb_log_periodic_and_thawing_desi_dr2),
  checkHeadline (@Vibe.TractableFrontiersClosure.thm_tfc_honest_tier_c_fundamental_frontiers_boundary)
]

/-- `Vibe.QuantumGravityBlackHoleEvap` (6 headline theorems). -/
private def manifest_QuantumGravityBlackHoleEvap : List Unit := [
  checkHeadline (@Vibe.QuantumGravityBlackHoleEvap.thm_qgb_four_simplex_bivector_closure_and_euler),
  checkHeadline (@Vibe.QuantumGravityBlackHoleEvap.thm_qgb_flat_regge_diffeomorphism_zero_modes),
  checkHeadline (@Vibe.QuantumGravityBlackHoleEvap.thm_qgb_holonomy_regularized_cosmological_and_bh_bounce),
  checkHeadline (@Vibe.QuantumGravityBlackHoleEvap.thm_qgb_qes_island_page_curve_phase_transition),
  checkHeadline (@Vibe.QuantumGravityBlackHoleEvap.thm_qgb_hayden_preskill_petz_decoupling_bound),
  checkHeadline (@Vibe.QuantumGravityBlackHoleEvap.thm_qgb_continuum_quantum_gravity_tier_c_boundary)
]

/-- `Vibe.ChiralSMGHiggsStrongCP` (6 headline theorems). -/
private def manifest_ChiralSMGHiggsStrongCP : List Unit := [
  checkHeadline (@Vibe.ChiralSMGHiggsStrongCP.thm_csh_ginsparg_wilson_and_luscher_chiral_index),
  checkHeadline (@Vibe.ChiralSMGHiggsStrongCP.thm_csh_luttinger_zero_anomaly_matching_and_spin10_smg),
  checkHeadline (@Vibe.ChiralSMGHiggsStrongCP.thm_csh_composite_so5_higgs_potential_and_tuning),
  checkHeadline (@Vibe.ChiralSMGHiggsStrongCP.thm_csh_nelson_barr_real_determinant_and_cp_witness),
  checkHeadline (@Vibe.ChiralSMGHiggsStrongCP.thm_csh_discrete_zn_axion_quality_bound),
  checkHeadline (@Vibe.ChiralSMGHiggsStrongCP.thm_csh_sm_frontier_tier_c_underdetermination)
]

/-- `Vibe.MeasurementCollapseAndSphaleronBaryogenesis` (6 headline theorems). -/
private def manifest_MeasurementCollapseAndSphaleronBaryogenesis : List Unit := [
  checkHeadline (@Vibe.MeasurementCollapseAndSphaleronBaryogenesis.thm_msb_linear_unitary_no_single_outcome_and_nosignaling),
  checkHeadline (@Vibe.MeasurementCollapseAndSphaleronBaryogenesis.thm_msb_csl_vs_unitary_experimental_discriminator),
  checkHeadline (@Vibe.MeasurementCollapseAndSphaleronBaryogenesis.thm_msb_harvey_turner_sphaleron_28_over_79),
  checkHeadline (@Vibe.MeasurementCollapseAndSphaleronBaryogenesis.thm_msb_sphaleron_barrier_and_sakharov_necessity),
  checkHeadline (@Vibe.MeasurementCollapseAndSphaleronBaryogenesis.thm_msb_2d_closed_plaquette_su2_gauss_covariance),
  checkHeadline (@Vibe.MeasurementCollapseAndSphaleronBaryogenesis.thm_msb_foundations_and_baryogenesis_tier_c_boundary)
]

/-- `Vibe.DynamicalGauge3D4DSU3` (6 headline theorems). -/
private def manifest_DynamicalGauge3D4DSU3 : List Unit := [
  checkHeadline (@Vibe.DynamicalGauge3D4DSU3.thm_g34_3d_cube_nonabelian_bianchi_and_gauss),
  checkHeadline (@Vibe.DynamicalGauge3D4DSU3.thm_g34_4d_five_cell_spin_network_dimension),
  checkHeadline (@Vibe.DynamicalGauge3D4DSU3.thm_g34_su3_gell_mann_algebra_and_casimir),
  checkHeadline (@Vibe.DynamicalGauge3D4DSU3.thm_g34_su3_rishon_link_and_baryon_singlet),
  checkHeadline (@Vibe.DynamicalGauge3D4DSU3.thm_g34_delta27_su3_eisenstein_plaquette_qca),
  checkHeadline (@Vibe.DynamicalGauge3D4DSU3.thm_g34_tier_c_continuum_su3_boundary)
]

/-- `Vibe.CurvedHoneycombDiracWalk` (6 headline theorems). -/
private def manifest_CurvedHoneycombDiracWalk : List Unit := [
  checkHeadline (@Vibe.CurvedHoneycombDiracWalk.thm_chd_clifford4_and_spin41_exact_zsqrt2_boost),
  checkHeadline (@Vibe.CurvedHoneycombDiracWalk.thm_chd_curved_spin_connection_walk_unitarity),
  checkHeadline (@Vibe.CurvedHoneycombDiracWalk.thm_chd_curved_c4_spin_holonomy_curvature),
  checkHeadline (@Vibe.CurvedHoneycombDiracWalk.thm_chd_lichnerowicz_dirac_vs_scalar_h4_dichotomy),
  checkHeadline (@Vibe.CurvedHoneycombDiracWalk.thm_chd_flat_limit_dirac_convergence_rate),
  checkHeadline (@Vibe.CurvedHoneycombDiracWalk.thm_chd_tier_c_bare_curvature_scale_boundary)
]

/-- `Vibe.DynamicalFermionGaugeBinding` (6 headline theorems). -/
private def manifest_DynamicalFermionGaugeBinding : List Unit := [
  checkHeadline (@Vibe.DynamicalFermionGaugeBinding.thm_dfb_fermion_car_and_covariant_gauss_commutation),
  checkHeadline (@Vibe.DynamicalFermionGaugeBinding.thm_dfb_dynamical_meson_strict_binding_sylvester),
  checkHeadline (@Vibe.DynamicalFermionGaugeBinding.thm_dfb_dynamical_string_breaking_threshold),
  checkHeadline (@Vibe.DynamicalFermionGaugeBinding.thm_dfb_su2_color_singlet_meson_and_diquark_baryon),
  checkHeadline (@Vibe.DynamicalFermionGaugeBinding.thm_dfb_matter_gauge_entanglement_vs_static_control),
  checkHeadline (@Vibe.DynamicalFermionGaugeBinding.thm_dfb_tier_c_bare_u_contact_vs_continuum_qcd)
]

/-- `Vibe.UnifiedLinkBeatAndBellTransport` (6 headline theorems). -/
private def manifest_UnifiedLinkBeatAndBellTransport : List Unit := [
  checkHeadline (@Vibe.UnifiedLinkBeatAndBellTransport.thm_ulb_link_beat_unitarity_and_local_gauss),
  checkHeadline (@Vibe.UnifiedLinkBeatAndBellTransport.thm_ulb_dynamical_flux_channeling_schur_bound),
  checkHeadline (@Vibe.UnifiedLinkBeatAndBellTransport.thm_ulb_unconditioned_chsh_eberhard_garg_mermin),
  checkHeadline (@Vibe.UnifiedLinkBeatAndBellTransport.thm_ulb_nonabelian_q8_delta27_link_upgrade),
  checkHeadline (@Vibe.UnifiedLinkBeatAndBellTransport.thm_ulb_exact_cyclotomic_bigint_link_preservation),
  checkHeadline (@Vibe.UnifiedLinkBeatAndBellTransport.thm_ulb_tier_c_zero_link_and_continuum_boundary)
]

/-- `Vibe.LoopLorentzProtectionAndHierarchy` (6 headline theorems). -/
private def manifest_LoopLorentzProtectionAndHierarchy : List Unit := [
  checkHeadline (@Vibe.LoopLorentzProtectionAndHierarchy.thm_llp_wf4_one_loop_kinetic_isotropy),
  checkHeadline (@Vibe.LoopLorentzProtectionAndHierarchy.thm_llp_collins_oh_foliation_liv_negative_control),
  checkHeadline (@Vibe.LoopLorentzProtectionAndHierarchy.thm_llp_horosphere_zero_intrinsic_curvature),
  checkHeadline (@Vibe.LoopLorentzProtectionAndHierarchy.thm_llp_regge_subdivision_curvature_suppression),
  checkHeadline (@Vibe.LoopLorentzProtectionAndHierarchy.thm_llp_astrophysical_crab_lhaaso_fermi_bounds),
  checkHeadline (@Vibe.LoopLorentzProtectionAndHierarchy.thm_llp_tier_c_all_loop_and_bare_bulk_boundary)
]

/-- `Vibe.AutonomousLocal4DQEC` (6 headline theorems). -/
private def manifest_AutonomousLocal4DQEC : List Unit := [
  checkHeadline (@Vibe.AutonomousLocal4DQEC.thm_alq_measurement_free_stinespring_qec_unitary),
  checkHeadline (@Vibe.AutonomousLocal4DQEC.thm_alq_ternary_gf3_majority_qutrit_suppression),
  checkHeadline (@Vibe.AutonomousLocal4DQEC.thm_alq_toom_nec_droplet_shrinking_vs_majority_trap),
  checkHeadline (@Vibe.AutonomousLocal4DQEC.thm_alq_live_bath_autonomous_margin_phase_transition.{0}),
  checkHeadline (@Vibe.AutonomousLocal4DQEC.thm_alq_exponential_4d_peierls_lifetime_scaling),
  checkHeadline (@Vibe.AutonomousLocal4DQEC.thm_alq_tier_c_closed_bare_u_entropy_sink_boundary)
]

/-- `Vibe.EmpiricalHumanEEGValidation` (6 headline theorems). -/
private def manifest_EmpiricalHumanEEGValidation : List Unit := [
  checkHeadline (@Vibe.EmpiricalHumanEEGValidation.thm_ehe_gaussian_cmi_ssa_nonneg_and_petz.{0, 0}),
  checkHeadline (@Vibe.EmpiricalHumanEEGValidation.thm_ehe_autonomous_margin_env_channel_monotone.{0, 0}),
  checkHeadline (@Vibe.EmpiricalHumanEEGValidation.thm_ehe_two_by_two_arousal_cancellation_exact),
  checkHeadline (@Vibe.EmpiricalHumanEEGValidation.thm_ehe_sign_flip_permutation_p_value_validity),
  checkHeadline (@Vibe.EmpiricalHumanEEGValidation.thm_ehe_c_odd_frontal_asymmetry_parity),
  checkHeadline (@Vibe.EmpiricalHumanEEGValidation.thm_ehe_tier_c_observational_eeg_vs_tms_pci_and_axiome)
]

/-- `Vibe.CanonicalLinkRuleAndAutonomousBell` (6 headline theorems). -/
private def manifest_CanonicalLinkRuleAndAutonomousBell : List Unit := [
  checkHeadline (@Vibe.CanonicalLinkRuleAndAutonomousBell.thm_cla_canonical_multi_site_link_beat_unitarity_and_lightcone),
  checkHeadline (@Vibe.CanonicalLinkRuleAndAutonomousBell.thm_cla_color_neutral_meson_zero_string_energy),
  checkHeadline (@Vibe.CanonicalLinkRuleAndAutonomousBell.thm_cla_meson_effective_dispersion_and_binding),
  checkHeadline (@Vibe.CanonicalLinkRuleAndAutonomousBell.thm_cla_receiver_free_entangled_meson_bell_violation),
  checkHeadline (@Vibe.CanonicalLinkRuleAndAutonomousBell.thm_cla_exact_cyclotomic_canonical_unitarity_and_reversal),
  checkHeadline (@Vibe.CanonicalLinkRuleAndAutonomousBell.thm_cla_tier_c_collimation_and_continuum_qcd_boundary)
]

/-- `Vibe.AllLoopLorentzAndScaleHierarchy` (6 headline theorems). -/
private def manifest_AllLoopLorentzAndScaleHierarchy : List Unit := [
  checkHeadline (@Vibe.AllLoopLorentzAndScaleHierarchy.thm_all_wf4_degree2_and_degree4_invariant_classification),
  checkHeadline (@Vibe.AllLoopLorentzAndScaleHierarchy.thm_all_all_loop_wf4_lorentz_protection),
  checkHeadline (@Vibe.AllLoopLorentzAndScaleHierarchy.thm_all_wick_rotation_and_dim8_astrophysical_clearance),
  checkHeadline (@Vibe.AllLoopLorentzAndScaleHierarchy.thm_all_exact_zsqrt2_horosphere_exponential_scale_hierarchy),
  checkHeadline (@Vibe.AllLoopLorentzAndScaleHierarchy.thm_all_two_loop_lattice_ward_and_symmetry_structure),
  checkHeadline (@Vibe.AllLoopLorentzAndScaleHierarchy.thm_all_tier_c_nonperturbative_lorentzian_and_epoch_boundary)
]

/-- `Vibe.DynamicalHorizonEntropySink` (6 headline theorems). -/
private def manifest_DynamicalHorizonEntropySink : List Unit := [
  checkHeadline (@Vibe.DynamicalHorizonEntropySink.thm_dhe_global_unitary_purity_and_local_entropy_export),
  checkHeadline (@Vibe.DynamicalHorizonEntropySink.thm_dhe_hyperbolic_tree_escape_vs_flat_recurrence),
  checkHeadline (@Vibe.DynamicalHorizonEntropySink.thm_dhe_unitary_shift_bath_refresh_and_margin_survival),
  checkHeadline (@Vibe.DynamicalHorizonEntropySink.thm_dhe_reflective_flat_box_recurrence_collapse),
  checkHeadline (@Vibe.DynamicalHorizonEntropySink.thm_dhe_hyperbolic_dilution_residual_heat_bound),
  checkHeadline (@Vibe.DynamicalHorizonEntropySink.thm_dhe_tier_c_poincare_recurrence_and_past_hypothesis)
]

/-- `Vibe.MultiCohortHumanEEGAndPCI` (6 headline theorems). -/
private def manifest_MultiCohortHumanEEGAndPCI : List Unit := [
  checkHeadline (@Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_pci_st_nonneg_zero_baseline_and_monotonicity),
  checkHeadline (@Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_wilcoxon_signed_rank_exact_dp_symmetry),
  checkHeadline (@Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_tep_trial_averaging_snr_and_baseline_invariance),
  checkHeadline (@Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_stouffer_and_fisher_meta_z_calibration),
  checkHeadline (@Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_paired_pci_vs_boundary_concordance_bounds),
  checkHeadline (@Vibe.MultiCohortHumanEEGAndPCI.thm_mhe_tier_c_observational_tms_and_prospective_n84_boundary)
]

/-- `Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA` (6 headline theorems). -/
private def manifest_SpinEntangledOpenPlaneBellAndLocalPlaqQCA : List Unit := [
  checkHeadline (@Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA.thm_spl_local_2d_plaquette_brickwork_unitarity_gauss_and_link_lightcone),
  checkHeadline (@Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA.thm_spl_exact_cyclotomic_2d_local_plaquette_reversal),
  checkHeadline (@Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA.thm_spl_dynamical_bipartite_spin_visibility_and_dephasing_threshold.{0, 0, 0}),
  checkHeadline (@Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA.thm_spl_2d_bound_meson_sylvester_gap_and_collimation_fresnel_bound),
  checkHeadline (@Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA.thm_spl_open_plane_2d_bell_violation_and_diffraction_obstruction),
  checkHeadline (@Vibe.SpinEntangledOpenPlaneBellAndLocalPlaqQCA.thm_spl_tier_c_continuum_qcd_and_3d_open_beam_boundary)
]

/-- `Vibe.FullTwoLoopQEDAndLorentzianWickProtection` (6 headline theorems). -/
private def manifest_FullTwoLoopQEDAndLorentzianWickProtection : List Unit := [
  checkHeadline (@Vibe.FullTwoLoopQEDAndLorentzianWickProtection.thm_ftq_full_twoloop_fermion_four_topology_wf4_isotropy),
  checkHeadline (@Vibe.FullTwoLoopQEDAndLorentzianWickProtection.thm_ftq_unprojected_twoloop_ward_cancellation_identity),
  checkHeadline (@Vibe.FullTwoLoopQEDAndLorentzianWickProtection.thm_ftq_os_reflection_positivity_sylvester_and_ghost_obstruction),
  checkHeadline (@Vibe.FullTwoLoopQEDAndLorentzianWickProtection.thm_ftq_kallen_lehmann_lorentzian_wick_dispersion_positivity),
  checkHeadline (@Vibe.FullTwoLoopQEDAndLorentzianWickProtection.thm_ftq_hyperbolic_epoch_efold_semigroup_and_bounds),
  checkHeadline (@Vibe.FullTwoLoopQEDAndLorentzianWickProtection.thm_ftq_tier_c_nonperturbative_lorentzian_and_inflation_boundary)
]

/-- `Vibe.Bulk3434AutonomousQECAndThermalHorizon` (6 headline theorems). -/
private def manifest_Bulk3434AutonomousQECAndThermalHorizon : List Unit := [
  checkHeadline (@Vibe.Bulk3434AutonomousQECAndThermalHorizon.thm_bht_3434_coxeter_shell_growth_and_boundary_skin_dominance),
  checkHeadline (@Vibe.Bulk3434AutonomousQECAndThermalHorizon.thm_bht_qubit_thermal_bath_critical_temperature_threshold),
  checkHeadline (@Vibe.Bulk3434AutonomousQECAndThermalHorizon.thm_bht_qutrit_gf3_thermal_bath_critical_threshold),
  checkHeadline (@Vibe.Bulk3434AutonomousQECAndThermalHorizon.thm_bht_landauer_unitary_entropy_export_capacity_bound),
  checkHeadline (@Vibe.Bulk3434AutonomousQECAndThermalHorizon.thm_bht_happy_24_1_8_dock_quartic_error_suppression),
  checkHeadline (@Vibe.Bulk3434AutonomousQECAndThermalHorizon.thm_bht_tier_c_bare_u_stabilizer_and_past_hypothesis_boundary)
]

/-- `Vibe.CrossLabHumanEEGAndAnesthesiaReplication` (6 headline theorems). -/
private def manifest_CrossLabHumanEEGAndAnesthesiaReplication : List Unit := [
  checkHeadline (@Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_effective_rank_entropy_and_redundancy_collapse),
  checkHeadline (@Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_ols_projection_idempotence_and_decay_annihilation),
  checkHeadline (@Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_dersimonian_laird_and_cochrane_q_nonnegativity),
  checkHeadline (@Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_benjamini_hochberg_fdr_and_holm_dominance),
  checkHeadline (@Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_three_state_reversibility_and_crosslab_stouffer_independence),
  checkHeadline (@Vibe.CrossLabHumanEEGAndAnesthesiaReplication.thm_cle_tier_c_crosslab_observational_and_prospective_boundary)
]

/-- `Vibe.DiscreteFlavorCouplingsAndStrongCP` (6 headline theorems). -/
private def manifest_DiscreteFlavorCouplingsAndStrongCP : List Unit := [
  checkHeadline (@Vibe.DiscreteFlavorCouplingsAndStrongCP.thm_dfc_d4_gauge_coupling_rg_sensitivity),
  checkHeadline (@Vibe.DiscreteFlavorCouplingsAndStrongCP.thm_dfc_higgs_veltman_custodial_tuning_floor),
  checkHeadline (@Vibe.DiscreteFlavorCouplingsAndStrongCP.thm_dfc_discrete_flavor_geodesic_hierarchy_bound),
  checkHeadline (@Vibe.DiscreteFlavorCouplingsAndStrongCP.thm_dfc_strong_cp_z18_axion_and_nelson_barr_protection),
  checkHeadline (@Vibe.DiscreteFlavorCouplingsAndStrongCP.thm_dfc_neutrino_seesaw_and_inverted_majorana_floor),
  checkHeadline (@Vibe.DiscreteFlavorCouplingsAndStrongCP.thm_dfc_sm_parameter_origin_honesty_boundary)
]

/-- `Vibe.NonPerturbative4DGravityYangMillsAndChiralSMG` (6 headline theorems). -/
private def manifest_NonPerturbative4DGravityYangMillsAndChiralSMG : List Unit := [
  checkHeadline (@Vibe.NonPerturbative4DGravityYangMillsAndChiralSMG.thm_npg_multiscale_ym_rg_mass_gap_reduction),
  checkHeadline (@Vibe.NonPerturbative4DGravityYangMillsAndChiralSMG.thm_npg_two_loop_asymptotic_freedom_scaling),
  checkHeadline (@Vibe.NonPerturbative4DGravityYangMillsAndChiralSMG.thm_npg_chiral_smg_luttinger_index_and_spin10_gap),
  checkHeadline (@Vibe.NonPerturbative4DGravityYangMillsAndChiralSMG.thm_npg_regge_coarse_grain_diff_and_asymptotic_safety),
  checkHeadline (@Vibe.NonPerturbative4DGravityYangMillsAndChiralSMG.thm_npg_unitary_page_curve_and_holonomy_bounce_ceiling),
  checkHeadline (@Vibe.NonPerturbative4DGravityYangMillsAndChiralSMG.thm_npg_measurement_trilemma_and_csl_visibility_contrast)
]

/-- `Vibe.CosmologyRealDataAndBaryogenesis` (6 headline theorems). -/
private def manifest_CosmologyRealDataAndBaryogenesis : List Unit := [
  checkHeadline (@Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_hyperbolic_cmb_log_frequency_and_bound),
  checkHeadline (@Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_past_hypothesis_cusp_horizon_entropy_arrow),
  checkHeadline (@Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_unimodular_cc_and_quintessence_nec_bound),
  checkHeadline (@Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_inelastic_dark_matter_recoil_kinematic_cutoff),
  checkHeadline (@Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_sakharov_necessity_and_sphaleron_conversion),
  checkHeadline (@Vibe.CosmologyRealDataAndBaryogenesis.thm_crb_cosmology_empirical_scope_boundary)
]

/-- `Vibe.ReversibleFluidicAndHoneycombPulseComputer` (6 headline theorems). -/
private def manifest_ReversibleFluidicAndHoneycombPulseComputer : List Unit := [
  checkHeadline (@Vibe.ReversibleFluidicAndHoneycombPulseComputer.thm_rfp_fredkin_fluidic_bijection_and_conservation),
  checkHeadline (@Vibe.ReversibleFluidicAndHoneycombPulseComputer.thm_rfp_three_water_carry_junction_conservation),
  checkHeadline (@Vibe.ReversibleFluidicAndHoneycombPulseComputer.thm_rfp_d4_24port_pulse_router_involution_and_charge),
  checkHeadline (@Vibe.ReversibleFluidicAndHoneycombPulseComputer.thm_rfp_gray_code_hamiltonian_reversibility),
  checkHeadline (@Vibe.ReversibleFluidicAndHoneycombPulseComputer.thm_rfp_landauer_zero_dissipation_vs_erasure_bound),
  checkHeadline (@Vibe.ReversibleFluidicAndHoneycombPulseComputer.thm_rfp_exact_time_reversal_and_coarse_entropy_return.{0, 0})
]

/-- `Vibe.Open3DGaugeQCAAndCollimatedBell` (6 headline theorems). -/
private def manifest_Open3DGaugeQCAAndCollimatedBell : List Unit := [
  checkHeadline (@Vibe.Open3DGaugeQCAAndCollimatedBell.thm_g3d_cube_six_face_bianchi_and_plaquette_commutation),
  checkHeadline (@Vibe.Open3DGaugeQCAAndCollimatedBell.thm_g3d_local_gauss_and_spatial_lightcone_witness),
  checkHeadline (@Vibe.Open3DGaugeQCAAndCollimatedBell.thm_g3d_seven_state_meson_3d_dispersion_and_binding),
  checkHeadline (@Vibe.Open3DGaugeQCAAndCollimatedBell.thm_g3d_fresnel_transverse_spread_and_aperture_bound.{0}),
  checkHeadline (@Vibe.Open3DGaugeQCAAndCollimatedBell.thm_g3d_spin_entangled_chsh_and_eberhard_threshold),
  checkHeadline (@Vibe.Open3DGaugeQCAAndCollimatedBell.thm_g3d_zeta9_3d_brickwork_reversibility_and_isotropic_dilution)
]

/-- `Vibe.Coupled3DChiralSMGAndGaugeBackreaction` (6 headline theorems). -/
private def manifest_Coupled3DChiralSMGAndGaugeBackreaction : List Unit := [
  checkHeadline (@Vibe.Coupled3DChiralSMGAndGaugeBackreaction.thm_csm_cube_q3_gauge_invariance_and_plaquette_flux),
  checkHeadline (@Vibe.Coupled3DChiralSMGAndGaugeBackreaction.thm_csm_spin7_eight_majorana_gap_and_no_bilinear_condensate),
  checkHeadline (@Vibe.Coupled3DChiralSMGAndGaugeBackreaction.thm_csm_domain_wall_exponential_chiral_localization),
  checkHeadline (@Vibe.Coupled3DChiralSMGAndGaugeBackreaction.thm_csm_ginsparg_wilson_chiral_projector_and_zero_mode),
  checkHeadline (@Vibe.Coupled3DChiralSMGAndGaugeBackreaction.thm_csm_luttinger_pole_minus_zero_anomaly_matching),
  checkHeadline (@Vibe.Coupled3DChiralSMGAndGaugeBackreaction.thm_csm_dynamical_z2_gauge_gauss_commutation)
]

/-- `Vibe.ContinuumD4YangMillsScalingAndReggeRG` (6 headline theorems). -/
private def manifest_ContinuumD4YangMillsScalingAndReggeRG : List Unit := [
  checkHeadline (@Vibe.ContinuumD4YangMillsScalingAndReggeRG.thm_ymr_su2_two_loop_asymptotic_scaling_positivity),
  checkHeadline (@Vibe.ContinuumD4YangMillsScalingAndReggeRG.thm_ymr_d4_triangular_plaquette_counts_and_o_a4_isotropy),
  checkHeadline (@Vibe.ContinuumD4YangMillsScalingAndReggeRG.thm_ymr_glueball_over_sqrt_sigma_dimensionless_invariance),
  checkHeadline (@Vibe.ContinuumD4YangMillsScalingAndReggeRG.thm_ymr_regge_schur_semigroup_associativity),
  checkHeadline (@Vibe.ContinuumD4YangMillsScalingAndReggeRG.thm_ymr_bahr_dittrich_diffeomorphism_restoration_scaling),
  checkHeadline (@Vibe.ContinuumD4YangMillsScalingAndReggeRG.thm_ymr_su2_racah_6j_triangle_and_orthogonality_identity)
]

/-- `Vibe.D4YangMillsMassGapAnd24CellGauge` (6 headline theorems). -/
private def manifest_D4YangMillsMassGapAnd24CellGauge : List Unit := [
  checkHeadline (@Vibe.D4YangMillsMassGapAnd24CellGauge.thm_dym_d4_triangular_mk_rg_positivity_and_scaling),
  checkHeadline (@Vibe.D4YangMillsMassGapAnd24CellGauge.thm_dym_24cell_balaban_small_large_field_stability),
  checkHeadline (@Vibe.D4YangMillsMassGapAnd24CellGauge.thm_dym_hurwitz_2t_2o_2i_su2_freezing_hierarchy),
  checkHeadline (@Vibe.D4YangMillsMassGapAnd24CellGauge.thm_dym_gevp_variational_bound_and_cornell_sommer),
  checkHeadline (@Vibe.D4YangMillsMassGapAnd24CellGauge.thm_dym_24cell_weight3_gauge_qca_bianchi_and_lightcone),
  checkHeadline (@Vibe.D4YangMillsMassGapAnd24CellGauge.thm_dym_clay_constructive_rg_obstruction_and_scope)
]

/-- `Vibe.ChiralGaugeSMGAndNonPertLorentz` (6 headline theorems). -/
private def manifest_ChiralGaugeSMGAndNonPertLorentz : List Unit := [
  checkHeadline (@Vibe.ChiralGaugeSMGAndNonPertLorentz.thm_cgl_asymmetric_chiral_3450_and_spin10_anomaly_cancellation),
  checkHeadline (@Vibe.ChiralGaugeSMGAndNonPertLorentz.thm_cgl_golterman_shamir_ward_and_luttinger_zero_identity),
  checkHeadline (@Vibe.ChiralGaugeSMGAndNonPertLorentz.thm_cgl_chiral_dw_left_right_asymmetric_gauge_profile),
  checkHeadline (@Vibe.ChiralGaugeSMGAndNonPertLorentz.thm_cgl_nonpert_wf4_symmetry_forces_isotropic_self_energy),
  checkHeadline (@Vibe.ChiralGaugeSMGAndNonPertLorentz.thm_cgl_strong_coupling_schwinger_dyson_contraction_and_speed_bound),
  checkHeadline (@Vibe.ChiralGaugeSMGAndNonPertLorentz.thm_cgl_tier_c_chiral_continuum_and_lorentzian_scope)
]

/-- `Vibe.EPRLQuantumGravityAndUnitaryCollapse` (6 headline theorems). -/
private def manifest_EPRLQuantumGravityAndUnitaryCollapse : List Unit := [
  checkHeadline (@Vibe.EPRLQuantumGravityAndUnitaryCollapse.thm_eqg_eprl_simplicity_map_and_immirzi_asymptotics),
  checkHeadline (@Vibe.EPRLQuantumGravityAndUnitaryCollapse.thm_eqg_indefinite_regge_conformal_mode_separation_and_schur),
  checkHeadline (@Vibe.EPRLQuantumGravityAndUnitaryCollapse.thm_eqg_24cell_simplicial_euler_and_regge_schlaefli_variation),
  checkHeadline (@Vibe.EPRLQuantumGravityAndUnitaryCollapse.thm_eqg_unitary_collapse_page_and_qes_island_transition),
  checkHeadline (@Vibe.EPRLQuantumGravityAndUnitaryCollapse.thm_eqg_hayden_preskill_petz_interior_recovery_bound),
  checkHeadline (@Vibe.EPRLQuantumGravityAndUnitaryCollapse.thm_eqg_tier_c_4d_qg_and_3p1d_collapse_scope)
]

/-- `Vibe.Toric4DMemoryAndDynamicalLinkBell` (6 headline theorems). -/
private def manifest_Toric4DMemoryAndDynamicalLinkBell : List Unit := [
  checkHeadline (@Vibe.Toric4DMemoryAndDynamicalLinkBell.thm_tmb_4d_toric_2form_chain_complex_and_stabilizer_commutation),
  checkHeadline (@Vibe.Toric4DMemoryAndDynamicalLinkBell.thm_tmb_4d_macroscopic_energy_barrier_vs_2d_constant_barrier),
  checkHeadline (@Vibe.Toric4DMemoryAndDynamicalLinkBell.thm_tmb_4d_peierls_thermal_threshold_and_exponential_lifetime),
  checkHeadline (@Vibe.Toric4DMemoryAndDynamicalLinkBell.thm_tmb_dynamical_link_gauge_invariant_meson_gauss_commutation),
  checkHeadline (@Vibe.Toric4DMemoryAndDynamicalLinkBell.thm_tmb_dynamical_flux_tube_eberhard_chsh_window),
  checkHeadline (@Vibe.Toric4DMemoryAndDynamicalLinkBell.thm_tmb_tier_c_bare_u_self_correction_and_macro_bell_scope)
]

/-- `Vibe.D4ReflectionPositivityAndQuantumLinkDTheory` (6 headline theorems). -/
private def manifest_D4ReflectionPositivityAndQuantumLinkDTheory : List Unit := [
  checkHeadline (@Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_d4_site_mirror_reflection_positivity_and_t2_psd),
  checkHeadline (@Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_d4_root_mirror_reflection_positivity_and_4d_chessboard),
  checkHeadline (@Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_so5_quantum_link_exact_continuous_su2_gauge_invariance),
  checkHeadline (@Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_qlm_plaquette_triangle_gauss_commutation),
  checkHeadline (@Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_dtheory_dimensional_reduction_exponential_xi_and_hyperbolic_depth),
  checkHeadline (@Vibe.D4ReflectionPositivityAndQuantumLinkDTheory.thm_rqd_tier_c_dtheory_5d_coulomb_and_clay_scope)
]

/-- `Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills` (6 headline theorems). -/
private def manifest_Wall2ToronCurvaturePolymerAnd3DYangMills : List Unit := [
  checkHeadline (@Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_exact_3link_bakry_emery_and_flat_toron_zero_curvature),
  checkHeadline (@Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_vandermonde_toron_repulsion_and_effective_hessian),
  checkHeadline (@Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_kotecky_preiss_polymer_convergence_and_mass_gap),
  checkHeadline (@Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_24cell_block_dobrushin_strict_improvement),
  checkHeadline (@Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_3d_ym_superrenormalizability_and_karabali_nair_gap),
  checkHeadline (@Vibe.Wall2ToronCurvaturePolymerAnd3DYangMills.thm_wty_3d_balaban_small_large_field_contraction_and_tier_c_scope)
]

/-- `Vibe.SO5QuantumLinkSignAnd5DCoulomb` (6 headline theorems). -/
private def manifest_SO5QuantumLinkSignAnd5DCoulomb : List Unit := [
  checkHeadline (@Vibe.SO5QuantumLinkSignAnd5DCoulomb.thm_sqc_nonstoquastic_cycle_obstruction),
  checkHeadline (@Vibe.SO5QuantumLinkSignAnd5DCoulomb.thm_sqc_so5_square_plaquette_gauss_and_even_link_selection),
  checkHeadline (@Vibe.SO5QuantumLinkSignAnd5DCoulomb.thm_sqc_fss_5d_o5_infrared_bound_and_mermin_wagner),
  checkHeadline (@Vibe.SO5QuantumLinkSignAnd5DCoulomb.thm_sqc_u1_villain_4d_5d_coulomb_peierls_stiffness),
  checkHeadline (@Vibe.SO5QuantumLinkSignAnd5DCoulomb.thm_sqc_elitzur_gauge_orbit_obstruction),
  checkHeadline (@Vibe.SO5QuantumLinkSignAnd5DCoulomb.thm_sqc_tier_c_5d_nonabelian_coulomb_boundary)
]

/-- `Vibe.WilsonFlowJacobianAndPolchinskiLSI` (6 headline theorems). -/
private def manifest_WilsonFlowJacobianAndPolchinskiLSI : List Unit := [
  checkHeadline (@Vibe.WilsonFlowJacobianAndPolchinskiLSI.thm_wfj_su2_liouville_trace_and_monotonicity_band),
  checkHeadline (@Vibe.WilsonFlowJacobianAndPolchinskiLSI.thm_wfj_skew_connection_trace_and_gronwall_instability),
  checkHeadline (@Vibe.WilsonFlowJacobianAndPolchinskiLSI.thm_wfj_pushforward_effective_action_and_hessian_obstruction),
  checkHeadline (@Vibe.WilsonFlowJacobianAndPolchinskiLSI.thm_wfj_polchinski_hjb_cole_hopf_and_prekopa_leindler),
  checkHeadline (@Vibe.WilsonFlowJacobianAndPolchinskiLSI.thm_wfj_polchinski_lsi_g1_stall_discriminant),
  checkHeadline (@Vibe.WilsonFlowJacobianAndPolchinskiLSI.thm_wfj_tier_c_nonlocal_jacobian_boundary)
]

/-- `Vibe.D3D4BlockMassGapAnd3DBalabanBridge` (6 headline theorems). -/
private def manifest_D3D4BlockMassGapAnd3DBalabanBridge : List Unit := [
  checkHeadline (@Vibe.D3D4BlockMassGapAnd3DBalabanBridge.thm_d34_d3_fcc_1d_axial_golden_ratio_and_disjoint_diamond),
  checkHeadline (@Vibe.D3D4BlockMassGapAnd3DBalabanBridge.thm_d34_z3_1d_axial_and_checkerboard_square_block),
  checkHeadline (@Vibe.D3D4BlockMassGapAnd3DBalabanBridge.thm_d34_d4_q3_independent_4triangle_star_record),
  checkHeadline (@Vibe.D3D4BlockMassGapAnd3DBalabanBridge.thm_d34_3d_multistep_balaban_stopping_scale_uniformity),
  checkHeadline (@Vibe.D3D4BlockMassGapAnd3DBalabanBridge.thm_d34_3d_vs_4d_crossover_window_comparison),
  checkHeadline (@Vibe.D3D4BlockMassGapAnd3DBalabanBridge.thm_d34_tier_c_crossover_gap_persistence)
]

/-- `Vibe.OsterwalderSchraderContinuumMassGap` (6 headline theorems). -/
private def manifest_OsterwalderSchraderContinuumMassGap : List Unit := [
  checkHeadline (@Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_rp_closed_cone_and_hilbert_quotient.{0}),
  checkHeadline (@Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_transfer_semigroup_descent_and_log_convexity),
  checkHeadline (@Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_uniform_lattice_to_continuum_gap_inheritance),
  checkHeadline (@Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_bounded_schwinger_subsequential_compactness),
  checkHeadline (@Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_conditional_clay_millennium_reduction),
  checkHeadline (@Vibe.OsterwalderSchraderContinuumMassGap.thm_osr_clay_hypothesis_independence_countermodels.{0})
]

/-- `Vibe.HyperbolicHierarchyAndD4Matching` (6 headline theorems). -/
private def manifest_HyperbolicHierarchyAndD4Matching : List Unit := [
  checkHeadline (@Vibe.HyperbolicHierarchyAndD4Matching.thm_hhd_horosphere_k20_electroweak_warp),
  checkHeadline (@Vibe.HyperbolicHierarchyAndD4Matching.thm_hhd_goldberger_wise_radion_minimum),
  checkHeadline (@Vibe.HyperbolicHierarchyAndD4Matching.thm_hhd_kk_graviton_sturm_liouville_positivity),
  checkHeadline (@Vibe.HyperbolicHierarchyAndD4Matching.thm_hhd_one_loop_cdg_scale_matching_and_rg_invariance),
  checkHeadline (@Vibe.HyperbolicHierarchyAndD4Matching.thm_hhd_hyperbolic_monopole_parker_dilution_threshold),
  checkHeadline (@Vibe.HyperbolicHierarchyAndD4Matching.thm_hhd_hierarchy_and_matching_honest_boundary)
]

/-- `Vibe.ModularFlavorSeesawAndStrongCPRGE` (6 headline theorems). -/
private def manifest_ModularFlavorSeesawAndStrongCPRGE : List Unit := [
  checkHeadline (@Vibe.ModularFlavorSeesawAndStrongCPRGE.thm_mfs_sl2z_fixed_point_zeros_and_hierarchy_wall),
  checkHeadline (@Vibe.ModularFlavorSeesawAndStrongCPRGE.thm_mfs_modular_potential_nonneg_and_fixed_point_stationarity),
  checkHeadline (@Vibe.ModularFlavorSeesawAndStrongCPRGE.thm_mfs_seesaw_rge_mass_sum_and_mbb_bounds),
  checkHeadline (@Vibe.ModularFlavorSeesawAndStrongCPRGE.thm_mfs_nelson_barr_tree_zero_and_radiative_ceiling),
  checkHeadline (@Vibe.ModularFlavorSeesawAndStrongCPRGE.thm_mfs_z18_axion_quality_vs_z5_failure),
  checkHeadline (@Vibe.ModularFlavorSeesawAndStrongCPRGE.thm_mfs_flavor_seesaw_strongcp_honest_boundary)
]

/-- `Vibe.CollapseBoundsAnd3DSphaleron` (6 headline theorems). -/
private def manifest_CollapseBoundsAnd3DSphaleron : List Unit := [
  checkHeadline (@Vibe.CollapseBoundsAnd3DSphaleron.thm_cbs_three_way_collapse_visibility_and_heating_separation),
  checkHeadline (@Vibe.CollapseBoundsAnd3DSphaleron.thm_cbs_hyperbolic_ball_branch_orthogonality_decay),
  checkHeadline (@Vibe.CollapseBoundsAnd3DSphaleron.thm_cbs_3d_su2_hedgehog_chern_simons_half),
  checkHeadline (@Vibe.CollapseBoundsAnd3DSphaleron.thm_cbs_klinkhamer_manton_energy_monotonicity_and_bounds),
  checkHeadline (@Vibe.CollapseBoundsAnd3DSphaleron.thm_cbs_morse_index_one_saddle_and_arrhenius_barrier),
  checkHeadline (@Vibe.CollapseBoundsAnd3DSphaleron.thm_cbs_collapse_and_3d_sphaleron_honest_boundary)
]

/-- `Vibe.DarkSectorAndJointCosmology` (6 headline theorems). -/
private def manifest_DarkSectorAndJointCosmology : List Unit := [
  checkHeadline (@Vibe.DarkSectorAndJointCosmology.thm_dsc_dark_sector_relic_and_bullet_bounds),
  checkHeadline (@Vibe.DarkSectorAndJointCosmology.thm_dsc_joint_chi2_cholesky_positivity_and_nec),
  checkHeadline (@Vibe.DarkSectorAndJointCosmology.thm_dsc_joint_tt_te_ee_fisher_variance_reduction),
  checkHeadline (@Vibe.DarkSectorAndJointCosmology.thm_dsc_hyperbolic_horosphere_inflation_ns_r_and_entropy),
  checkHeadline (@Vibe.DarkSectorAndJointCosmology.thm_dsc_exact_omega_log_periodicity_identity),
  checkHeadline (@Vibe.DarkSectorAndJointCosmology.thm_dsc_dark_sector_and_cosmology_honest_boundary)
]

/-- `Vibe.HumanSleepStageUnityAndValence` (6 headline theorems). -/
private def manifest_HumanSleepStageUnityAndValence : List Unit := [
  checkHeadline (@Vibe.HumanSleepStageUnityAndValence.thm_hsv_within_subject_pairing_eliminates_baseline_confound),
  checkHeadline (@Vibe.HumanSleepStageUnityAndValence.thm_hsv_exact_sign_flip_permutation_type1_calibration),
  checkHeadline (@Vibe.HumanSleepStageUnityAndValence.thm_hsv_ssa_effective_dimension_and_spectral_entropy_bounds),
  checkHeadline (@Vibe.HumanSleepStageUnityAndValence.thm_hsv_emg_atonia_double_dissociation_identifiability),
  checkHeadline (@Vibe.HumanSleepStageUnityAndValence.thm_hsv_cross_state_sleep_anesthesia_monotonicity),
  checkHeadline (@Vibe.HumanSleepStageUnityAndValence.thm_hsv_sleep_eeg_and_axiome_honest_boundary)
]

/-- `Vibe.BareSubstrateKinematicsAndIsotropy` (6 headline theorems). -/
private def manifest_BareSubstrateKinematicsAndIsotropy : List Unit := [
  checkHeadline (@Vibe.BareSubstrateKinematicsAndIsotropy.thm_bsk_twelve_line_5design_and_m6_anisotropy),
  checkHeadline (@Vibe.BareSubstrateKinematicsAndIsotropy.thm_bsk_lineon_4m_inertia_and_branch_splitting),
  checkHeadline (@Vibe.BareSubstrateKinematicsAndIsotropy.thm_bsk_wf4_mixer_restores_isotropic_dispersion),
  checkHeadline (@Vibe.BareSubstrateKinematicsAndIsotropy.thm_bsk_bound_pair_quartic_continuum_limit),
  checkHeadline (@Vibe.BareSubstrateKinematicsAndIsotropy.thm_bsk_static_pull_q_eight_thirds_and_darwin_cancellation),
  checkHeadline (@Vibe.BareSubstrateKinematicsAndIsotropy.thm_bsk_bare_substrate_kinematics_honest_boundary)
]

/-- `Vibe.LorentzianEPRLAndDynamicalCollapse` (6 headline theorems). -/
private def manifest_LorentzianEPRLAndDynamicalCollapse : List Unit := [
  checkHeadline (@Vibe.LorentzianEPRLAndDynamicalCollapse.thm_ledc_sl2c_principal_series_casimir_and_gamma_unbounded),
  checkHeadline (@Vibe.LorentzianEPRLAndDynamicalCollapse.thm_ledc_lorentzian_tent_causal_lightcone_cone),
  checkHeadline (@Vibe.LorentzianEPRLAndDynamicalCollapse.thm_ledc_jt_dilaton_apparent_horizon_and_qes_extremum),
  checkHeadline (@Vibe.LorentzianEPRLAndDynamicalCollapse.thm_ledc_twirled_petz_kernel_normalization_and_recovery_bound),
  checkHeadline (@Vibe.LorentzianEPRLAndDynamicalCollapse.thm_ledc_ltb_holonomy_bounce_density_ceiling_and_shell_ordering),
  checkHeadline (@Vibe.LorentzianEPRLAndDynamicalCollapse.thm_ledc_tier_c_continuum_4d_backreaction_boundary)
]

/-- `Vibe.HyperbolicDenseGaugeAndDualPeterWeyl` (6 headline theorems). -/
private def manifest_HyperbolicDenseGaugeAndDualPeterWeyl : List Unit := [
  checkHeadline (@Vibe.HyperbolicDenseGaugeAndDualPeterWeyl.thm_hdgp_lps_s5_s13_norm_and_ramanujan_strict_contraction),
  checkHeadline (@Vibe.HyperbolicDenseGaugeAndDualPeterWeyl.thm_hdgp_hurwitz_2t_closed_subgroup_obstruction),
  checkHeadline (@Vibe.HyperbolicDenseGaugeAndDualPeterWeyl.thm_hdgp_peter_weyl_clebsch_gordan_gauss_admissibility),
  checkHeadline (@Vibe.HyperbolicDenseGaugeAndDualPeterWeyl.thm_hdgp_peter_weyl_tridiagonal_character_saturation_bound),
  checkHeadline (@Vibe.HyperbolicDenseGaugeAndDualPeterWeyl.thm_hdgp_string_net_proca_mass_vs_topological_splitting),
  checkHeadline (@Vibe.HyperbolicDenseGaugeAndDualPeterWeyl.thm_hdgp_tier_c_continuum_4d_dense_gauge_boundary)
]

/-- `Vibe.D4SU3GlueballAndRishonQuantumLink` (6 headline theorems). -/
private def manifest_D4SU3GlueballAndRishonQuantumLink : List Unit := [
  checkHeadline (@Vibe.D4SU3GlueballAndRishonQuantumLink.thm_dsr_su6_antisymmetric_three_rishon_decomposition),
  checkHeadline (@Vibe.D4SU3GlueballAndRishonQuantumLink.thm_dsr_su3_beta0_asymptotic_freedom_and_4d_marginal_scaling),
  checkHeadline (@Vibe.D4SU3GlueballAndRishonQuantumLink.thm_dsr_su3_subgroup_order_and_gap_monotonicity),
  checkHeadline (@Vibe.D4SU3GlueballAndRishonQuantumLink.thm_dsr_adjoint_action_plaquette_lower_bound),
  checkHeadline (@Vibe.D4SU3GlueballAndRishonQuantumLink.thm_dsr_covariant_block_spin_intertwining_and_4d_volume_scaling),
  checkHeadline (@Vibe.D4SU3GlueballAndRishonQuantumLink.thm_dsr_tier_c_continuum_4d_su3_mass_gap_boundary)
]

/-- `Vibe.DynamicalChiralGaugeSMGAndLorentzianQFT` (6 headline theorems). -/
private def manifest_DynamicalChiralGaugeSMGAndLorentzianQFT : List Unit := [
  checkHeadline (@Vibe.DynamicalChiralGaugeSMGAndLorentzianQFT.thm_dcsl_3450_anomaly_cancellation_vs_3440_obstruction),
  checkHeadline (@Vibe.DynamicalChiralGaugeSMGAndLorentzianQFT.thm_dcsl_chiral_transversality_and_massless_gauge_criterion),
  checkHeadline (@Vibe.DynamicalChiralGaugeSMGAndLorentzianQFT.thm_dcsl_spin7_many_body_luttinger_zero_and_mirror_gap),
  checkHeadline (@Vibe.DynamicalChiralGaugeSMGAndLorentzianQFT.thm_dcsl_os_kallen_lehmann_lorentzian_lightcone_isotropy),
  checkHeadline (@Vibe.DynamicalChiralGaugeSMGAndLorentzianQFT.thm_dcsl_dim8_astrophysical_suppression_hierarchy),
  checkHeadline (@Vibe.DynamicalChiralGaugeSMGAndLorentzianQFT.thm_dcsl_tier_c_continuum_chiral_smg_and_lorentzian_qft_boundary)
]

/-- `Vibe.Ternary4DAutonomousQECAndNonAbelianBell` (6 headline theorems). -/
private def manifest_Ternary4DAutonomousQECAndNonAbelianBell : List Unit := [
  checkHeadline (@Vibe.Ternary4DAutonomousQECAndNonAbelianBell.thm_tqnb_gf3_torus_chain_nilpotency_and_betti_rank),
  checkHeadline (@Vibe.Ternary4DAutonomousQECAndNonAbelianBell.thm_tqnb_bhm_exponential_splitting_vs_unprotected_linear),
  checkHeadline (@Vibe.Ternary4DAutonomousQECAndNonAbelianBell.thm_tqnb_q8_nonabelian_group_and_singlet_invariance),
  checkHeadline (@Vibe.Ternary4DAutonomousQECAndNonAbelianBell.thm_tqnb_eberhard_chsh_efficiency_threshold),
  checkHeadline (@Vibe.Ternary4DAutonomousQECAndNonAbelianBell.thm_tqnb_zero_link_fraunhofer_spreading_obstruction),
  checkHeadline (@Vibe.Ternary4DAutonomousQECAndNonAbelianBell.thm_tqnb_tier_c_bare_u_qec_and_bell_boundary)
]

/-- `Vibe.D4SU3ContinuumScalingAndMultiStarGap` (6 headline theorems). -/
private def manifest_D4SU3ContinuumScalingAndMultiStarGap : List Unit := [
  checkHeadline (@Vibe.D4SU3ContinuumScalingAndMultiStarGap.thm_dsm_r_edge_q3_bipartition_and_block_combinatorics),
  checkHeadline (@Vibe.D4SU3ContinuumScalingAndMultiStarGap.thm_dsm_weitz_overlap_obstruction_and_spin_pair_counterexample),
  checkHeadline (@Vibe.D4SU3ContinuumScalingAndMultiStarGap.thm_dsm_weitz_m4_su2_and_su3_record_certificates),
  checkHeadline (@Vibe.D4SU3ContinuumScalingAndMultiStarGap.thm_dsm_d4_vs_z4_wilson_flow_and_volume_normalization),
  checkHeadline (@Vibe.D4SU3ContinuumScalingAndMultiStarGap.thm_dsm_wf4_rotational_cancellation_and_wls_scaling),
  checkHeadline (@Vibe.D4SU3ContinuumScalingAndMultiStarGap.thm_dsm_tier_c_continuum_and_crossover_boundary)
]

/-- `Vibe.CyclotomicBoundStatesAndCompactonThreshold` (5 headline theorems). -/
private def manifest_CyclotomicBoundStatesAndCompactonThreshold : List Unit := [
  checkHeadline (@Vibe.CyclotomicBoundStatesAndCompactonThreshold.thm_cbct_universal_symk_contact_identity),
  checkHeadline (@Vibe.CyclotomicBoundStatesAndCompactonThreshold.thm_cbct_all_k_dispersion_quadratic),
  checkHeadline (@Vibe.CyclotomicBoundStatesAndCompactonThreshold.thm_cbct_tetron_z_omega_1_7_certificate),
  checkHeadline (@Vibe.CyclotomicBoundStatesAndCompactonThreshold.thm_cbct_free_f4_f12_subgroups_and_97pct_excision),
  checkHeadline (@Vibe.CyclotomicBoundStatesAndCompactonThreshold.thm_cbct_sharp_compacton_threshold_and_breathers)
]

/-- `Vibe.HyperbolicTernaryQLDPCAndD4Isoperimetry` (3 headline theorems). -/
private def manifest_HyperbolicTernaryQLDPCAndD4Isoperimetry : List Unit := [
  checkHeadline (@Vibe.HyperbolicTernaryQLDPCAndD4Isoperimetry.thm_hqdi_d4_simplicial_isoperimetric_2L),
  checkHeadline (@Vibe.HyperbolicTernaryQLDPCAndD4Isoperimetry.thm_hqdi_hyperbolic_qldpc_gauss_bonnet_and_768),
  checkHeadline (@Vibe.HyperbolicTernaryQLDPCAndD4Isoperimetry.thm_hqdi_b2_distance_bracket_and_peeling)
]

/-- `Vibe.HurwitzCompositionAlgebra` (4 headline theorems). -/
private def manifest_HurwitzCompositionAlgebra : List Unit := [
  checkHeadline (@Vibe.thm_hca_clifford_dim_dvd.{0}),
  checkHeadline (@Vibe.thm_hca_real_clifford_dim_pinch),
  checkHeadline (@Vibe.thm_hca_hurwitz_composition_algebra_dim.{0}),
  checkHeadline (@Vibe.thm_hca_hurwitz_witnesses_1_2_4_8)
]

/-- `Vibe.UniformSteinbergContoursAndCatalystFreeCA` (5 headline theorems). -/
private def manifest_UniformSteinbergContoursAndCatalystFreeCA : List Unit := [
  checkHeadline (@Vibe.thm_uscf_uniform_3symbol_steinberg_collapse),
  checkHeadline (@Vibe.uscf_run2IPDA_eq_iterD0L),
  checkHeadline (@Vibe.thm_uscf_maslov_2ipda_and_dual_graph_law),
  checkHeadline (@Vibe.thm_uscf_catalyst_free_wf4_and_min_alphabet),
  checkHeadline (@Vibe.thm_uscf_forward_order_geodesic_and_wires)
]

/-- `Vibe.HyperbolicGreedyRoutingAndLocalWF4Coin` (3 headline theorems). -/
private def manifest_HyperbolicGreedyRoutingAndLocalWF4Coin : List Unit := [
  checkHeadline (@Vibe.HyperbolicGreedyRoutingAndLocalWF4Coin.thm_hgrc_greedy_wall_pairing_and_horosphere_isometry),
  checkHeadline (@Vibe.HyperbolicGreedyRoutingAndLocalWF4Coin.thm_hgrc_local_wf4_coin_3x3_reduction_and_isotropy),
  checkHeadline (@Vibe.HyperbolicGreedyRoutingAndLocalWF4Coin.thm_hgrc_collins_perez_rapidity_divergence)
]

/-- `Vibe.RACGCartierFoataBijectionAndCensus` (5 headline theorems). -/
private def manifest_RACGCartierFoataBijectionAndCensus : List Unit := [
  checkHeadline (@Vibe.RACGCartierFoataBijectionAndCensus.thm_rcfb_rat_reciprocal_schur_bound),
  checkHeadline (@Vibe.RACGCartierFoataBijectionAndCensus.rcfb_cfLeftActRaw_valid),
  checkHeadline (@Vibe.RACGCartierFoataBijectionAndCensus.thm_rcfb_racg24_equiv_valid_cf),
  checkHeadline (@Vibe.RACGCartierFoataBijectionAndCensus.thm_rcfb_s1_diamond_h1_vanishes),
  checkHeadline (@Vibe.RACGCartierFoataBijectionAndCensus.thm_rcfb_5334_gamma120_and_depth1_bound)
]

/-- `Vibe.SpectralDepth4Bracket` (4 headline theorems). -/
private def manifest_SpectralDepth4Bracket : List Unit := [
  checkHeadline (@Vibe.SpectralDepth4Bracket.sd4_rat_reciprocal_schur_bound),
  checkHeadline (@Vibe.SpectralDepth4Bracket.thm_sd4_depth4_automaton_and_reciprocity),
  checkHeadline (@Vibe.SpectralDepth4Bracket.thm_sd4_depth4_nagnibeda_upper_and_subgraph_bound),
  checkHeadline (@Vibe.SpectralDepth4Bracket.thm_sd4_combined_spectral_bracket)
]

/-- `Vibe.D4BalabanCoercivityAndIntegratedArmGap` (4 headline theorems). -/
private def manifest_D4BalabanCoercivityAndIntegratedArmGap : List Unit := [
  checkHeadline (@Vibe.D4BalabanCoercivityAndIntegratedArmGap.thm_dbig_d4_spanning_tree_conservation),
  checkHeadline (@Vibe.D4BalabanCoercivityAndIntegratedArmGap.thm_dbig_integrated_arm_b9_contraction_schema),
  checkHeadline (@Vibe.D4BalabanCoercivityAndIntegratedArmGap.thm_dbig_d4_balaban_optical_gap_12_and_voronoi_coercivity),
  checkHeadline (@Vibe.D4BalabanCoercivityAndIntegratedArmGap.thm_dbig_clay_crossover_scope_boundary)
]

/-- `Vibe.DistributedAssociativeMemory3434` (8 headline theorems). -/
private def manifest_DistributedAssociativeMemory3434 : List Unit := [
  checkHeadline (@Vibe.DistributedAssociativeMemory3434.DamRootedTree.localReduce_add_exact),
  checkHeadline (@Vibe.DistributedAssociativeMemory3434.DamRootedTree.localReduce_or_exact),
  checkHeadline (@Vibe.DistributedAssociativeMemory3434.DamRootedTree.blelloch_2R_exact),
  checkHeadline (@Vibe.DistributedAssociativeMemory3434.thm_dam_pipelined_steinberg_asc_2R_plus_w),
  checkHeadline (@Vibe.DistributedAssociativeMemory3434.thm_dam_cheeger_wall_bisection_separation),
  checkHeadline (@Vibe.DistributedAssociativeMemory3434.thm_dam_hyperbolic_memory_packing_and_lyapunov),
  checkHeadline (@Vibe.DistributedAssociativeMemory3434.thm_dam_ternary_vsa_coherence_and_golay_cam),
  checkHeadline (@Vibe.DistributedAssociativeMemory3434.thm_dam_bijective_landauer_recall_sink)
]

/-- `Vibe.MultiscaleHyperbolicSimulation` (6 headline theorems). -/
private def manifest_MultiscaleHyperbolicSimulation : List Unit := [
  checkHeadline (@Vibe.MultiscaleHyperbolic.mhs_ballVolume_exact),
  checkHeadline (@Vibe.MultiscaleHyperbolic.thm_mhs_sparse_cf_causal_cone_exact.{0, 0}),
  checkHeadline (@Vibe.MultiscaleHyperbolic.thm_mhs_wf4_dag_memo_soundness.{0, 0, 0, 0, 0, 0}),
  checkHeadline (@Vibe.MultiscaleHyperbolic.thm_mhs_d4_voronoi_rg_16_pow_k.{0, 0}),
  checkHeadline (@Vibe.MultiscaleHyperbolic.thm_mhs_steinberg_impedance_passivity),
  checkHeadline (@Vibe.MultiscaleHyperbolic.thm_mhs_shannon_kolmogorov_nogo.{0})
]

/-- `Vibe.HyperbolicMorphismsAndDistortion` (4 headline theorems). -/
private def manifest_HyperbolicMorphismsAndDistortion : List Unit := [
  checkHeadline (@Vibe.HyperbolicMorphismsAndDistortion.thm_hmd_racg_retraction_homomorphisms),
  checkHeadline (@Vibe.HyperbolicMorphismsAndDistortion.thm_hmd_functorial_ca_factor_criterion),
  checkHeadline (@Vibe.HyperbolicMorphismsAndDistortion.thm_hmd_4d_honeycomb_incommensurability_atlas),
  checkHeadline (@Vibe.HyperbolicMorphismsAndDistortion.thm_hmd_euclidean_embedding_distortion_and_wirelength)
]

/-- `Vibe.DiscreteToContinuousHomomorphism` (5 headline theorems). -/
private def manifest_DiscreteToContinuousHomomorphism : List Unit := [
  checkHeadline (@Vibe.DiscreteToContinuousHomomorphism.thm_dch_d4_kempf_shannon_2x_sampling),
  checkHeadline (@Vibe.DiscreteToContinuousHomomorphism.thm_dch_exact_continuous_pde_representations),
  checkHeadline (@Vibe.DiscreteToContinuousHomomorphism.thm_dch_d4q24_isotropic_navier_stokes),
  checkHeadline (@Vibe.DiscreteToContinuousHomomorphism.thm_dch_palindromic_bch_and_cochain_tower.{0}),
  checkHeadline (@Vibe.DiscreteToContinuousHomomorphism.thm_dch_nyquist_bandwidth_doubling_nogo)
]

/-- `Vibe.BulkToHorosphereProjection` (4 headline theorems). -/
private def manifest_BulkToHorosphereProjection : List Unit := [
  checkHeadline (@Vibe.thm_bhp_parabolic_horosphere_z3_and_cusp_fix),
  checkHeadline (@Vibe.thm_bhp_dtn_schur_complement_psd_and_harmonic_min),
  checkHeadline (@Vibe.thm_bhp_wb3_cubic_anisotropy_vs_wf4_isotropy),
  checkHeadline (@Vibe.thm_bhp_ads4_cft3_scaling_and_tier_c_boundary)
]

/-- `Vibe.DynamicalGaugeFermionScattering3D` (4 headline theorems). -/
private def manifest_DynamicalGaugeFermionScattering3D : List Unit := [
  checkHeadline (@Vibe.DynamicalGaugeFermionScattering3D.thm_dgfs_q8_nonabelian_gauss_commutation_and_bare_violation),
  checkHeadline (@Vibe.DynamicalGaugeFermionScattering3D.thm_dgfs_color_singlet_meson_and_two_meson_invariance),
  checkHeadline (@Vibe.DynamicalGaugeFermionScattering3D.thm_dgfs_string_breaking_avoided_crossing_and_saturation),
  checkHeadline (@Vibe.DynamicalGaugeFermionScattering3D.thm_dgfs_glueball_meson_decay_and_tier_c_boundary)
]

/-- `Vibe.CoupledReggeGravityWaves4D` (4 headline theorems). -/
private def manifest_CoupledReggeGravityWaves4D : List Unit := [
  checkHeadline (@Vibe.CoupledReggeGravityWaves4D.thm_crgw_spin2_tt_two_polarizations_and_orthogonality),
  checkHeadline (@Vibe.CoupledReggeGravityWaves4D.thm_crgw_d4_spin2_o4_isotropy_vs_z4_anisotropy),
  checkHeadline (@Vibe.CoupledReggeGravityWaves4D.thm_crgw_einstein_lensing_factor_two_and_weak_field),
  checkHeadline (@Vibe.CoupledReggeGravityWaves4D.thm_crgw_holonomy_os_bounce_and_tier_c_boundary)
]

/-- `Vibe.UnitaryOpenSinkAgency3434` (4 headline theorems). -/
private def manifest_UnitaryOpenSinkAgency3434 : List Unit := [
  checkHeadline (@Vibe.UnitaryOpenSinkAgency3434.thm_uosa_c_odd_valence_orthogonal_to_charge),
  checkHeadline (@Vibe.UnitaryOpenSinkAgency3434.thm_uosa_unitary_feedback_agent_and_valence_gain),
  checkHeadline (@Vibe.UnitaryOpenSinkAgency3434.thm_uosa_hyperbolic_sink_vs_closed_box_survival),
  checkHeadline (@Vibe.UnitaryOpenSinkAgency3434.thm_uosa_compatibilist_agency_and_tier_c_boundary)
]

/-- `Vibe.ChiralGaugeSMG4D` (4 headline theorems). -/
private def manifest_ChiralGaugeSMG4D : List Unit := [
  checkHeadline (@Vibe.ChiralGaugeSMG4D.thm_cgsmg_anomaly_free_vs_anomalous_gauss_selection),
  checkHeadline (@Vibe.ChiralGaugeSMG4D.thm_cgsmg_coupled_gauge_smg_zero_condensate),
  checkHeadline (@Vibe.ChiralGaugeSMG4D.thm_cgsmg_luttinger_zero_and_mirror_wall_decoupling),
  checkHeadline (@Vibe.ChiralGaugeSMG4D.thm_cgsmg_tier_c_continuum_chiral_gauge_boundary)
]

/-- `Vibe.BornMeasureUniqueness3434` (4 headline theorems). -/
private def manifest_BornMeasureUniqueness3434 : List Unit := [
  checkHeadline (@Vibe.BornMeasureUniqueness3434.thm_bmu_fine_graining_forces_q_eq_two),
  checkHeadline (@Vibe.BornMeasureUniqueness3434.thm_bmu_envariance_monotonicity_uniquely_born),
  checkHeadline (@Vibe.BornMeasureUniqueness3434.thm_bmu_vibe_coin_split_and_chernoff_concentration),
  checkHeadline (@Vibe.BornMeasureUniqueness3434.thm_bmu_zero_axiom_impossibility_and_bridge_floor)
]

/-- `Vibe.InducedCouplingAndDiscreteFlavor3434` (4 headline theorems). -/
private def manifest_InducedCouplingAndDiscreteFlavor3434 : List Unit := [
  checkHeadline (@Vibe.InducedCouplingAndDiscreteFlavor3434.thm_icdf_d4_induced_gauge_dynkin_and_rg_exact),
  checkHeadline (@Vibe.InducedCouplingAndDiscreteFlavor3434.thm_icdf_geodesic_epsilon_and_georgi_jarlskog_ratios),
  checkHeadline (@Vibe.InducedCouplingAndDiscreteFlavor3434.thm_icdf_koide_tm1_and_gst_parameter_free_invariants),
  checkHeadline (@Vibe.InducedCouplingAndDiscreteFlavor3434.thm_icdf_discrete_parameter_counting_and_irreducible_moduli)
]

/-- `Vibe.MorseFibrationAndSubgroupDistillation3434` (4 headline theorems). -/
private def manifest_MorseFibrationAndSubgroupDistillation3434 : List Unit := [
  checkHeadline (@Vibe.MorseFibrationAndSubgroupDistillation3434.thm_mfsd_gamma24_three_coloring_and_subgroup_atlas),
  checkHeadline (@Vibe.MorseFibrationAndSubgroupDistillation3434.thm_mfsd_sheet_partition_and_cover_bounds),
  checkHeadline (@Vibe.MorseFibrationAndSubgroupDistillation3434.thm_mfsd_bestvina_brady_morse_link_topology),
  checkHeadline (@Vibe.MorseFibrationAndSubgroupDistillation3434.thm_mfsd_retraction_functor_and_distillation_loss)
]

/-- `Vibe.SixUniverseKaluzaKleinAblation` (4 headline theorems). -/
private def manifest_SixUniverseKaluzaKleinAblation : List Unit := [
  checkHeadline (@Vibe.SixUniverseKaluzaKleinAblation.thm_suka_d3_octahedral_fail_so3_isotropy_vs_d4_exact),
  checkHeadline (@Vibe.SixUniverseKaluzaKleinAblation.thm_suka_kk_channel_folding_unitarity_and_z3_fiber),
  checkHeadline (@Vibe.SixUniverseKaluzaKleinAblation.thm_suka_six_universe_curvature_gap_and_sink_separation),
  checkHeadline (@Vibe.SixUniverseKaluzaKleinAblation.thm_suka_concentric_shell_dispersion_and_mass_gap)
]

/-- `Vibe.BoundarylessHyperbolic4Manifolds3434` (4 headline theorems). -/
private def manifest_BoundarylessHyperbolic4Manifolds3434 : List Unit := [
  checkHeadline (@Vibe.BoundarylessHyperbolic4Manifolds3434.thm_bh4m_color_quotient_local_3434_isomorphism),
  checkHeadline (@Vibe.BoundarylessHyperbolic4Manifolds3434.thm_bh4m_gauss_bonnet_euler_and_dual_chain_nilpotency),
  checkHeadline (@Vibe.BoundarylessHyperbolic4Manifolds3434.thm_bh4m_homological_qldpc_rank_and_rate_bound),
  checkHeadline (@Vibe.BoundarylessHyperbolic4Manifolds3434.thm_bh4m_wall_free_unitarity_and_finite_cover_boundary)
]

/-- `Vibe.CountingSignatureCasimirSuperfluid3434` (4 headline theorems). -/
private def manifest_CountingSignatureCasimirSuperfluid3434 : List Unit := [
  checkHeadline (@Vibe.CountingSignatureCasimirSuperfluid3434.thm_cscs_qec_counting_signature_separability),
  checkHeadline (@Vibe.CountingSignatureCasimirSuperfluid3434.thm_cscs_d4_casimir_attractive_scaling),
  checkHeadline (@Vibe.CountingSignatureCasimirSuperfluid3434.thm_cscs_superfluid_goldstone_stiffness_bound),
  checkHeadline (@Vibe.CountingSignatureCasimirSuperfluid3434.thm_cscs_horosphere_graphene_viscosity_reduction)
]

/-- `Vibe.SpectralSurvivorKillAndExactB2Distance` (8 headline theorems). -/
private def manifest_SpectralSurvivorKillAndExactB2Distance : List Unit := [
  checkHeadline (@Vibe.SpectralSurvivorKillAndExactB2Distance.sskd_collatz_wielandt_rayleigh_lower),
  checkHeadline (@Vibe.SpectralSurvivorKillAndExactB2Distance.sskd_outward_rounded_rayleigh_tail_drop),
  checkHeadline (@Vibe.SpectralSurvivorKillAndExactB2Distance.sskd_cubic_strict_mono_real),
  checkHeadline (@Vibe.SpectralSurvivorKillAndExactB2Distance.sskd_inactive_bulk23_c1_ge_2),
  checkHeadline (@Vibe.SpectralSurvivorKillAndExactB2Distance.thm_sskd_depth5_or_refined_rayleigh_lower_bound),
  checkHeadline (@Vibe.SpectralSurvivorKillAndExactB2Distance.thm_sskd_cubic_survivor_elimination_certificate),
  checkHeadline (@Vibe.SpectralSurvivorKillAndExactB2Distance.thm_sskd_b2_wf4_orbit_distance_collapse),
  checkHeadline (@Vibe.SpectralSurvivorKillAndExactB2Distance.thm_sskd_spectral_and_qldpc_honest_bounds)
]

/-- `Vibe.CompactonArcClosureAndFiniteDensityBareU` (4 headline theorems). -/
private def manifest_CompactonArcClosureAndFiniteDensityBareU : List Unit := [
  checkHeadline (@Vibe.CompactonArcClosureAndFiniteDensityBareU.thm_cacf_near_unity_ping_pong_excision),
  checkHeadline (@Vibe.CompactonArcClosureAndFiniteDensityBareU.thm_cacf_compacton_residual_arc_bound),
  checkHeadline (@Vibe.CompactonArcClosureAndFiniteDensityBareU.thm_cacf_arbitrary_finite_density_line_parity_rigidity),
  checkHeadline (@Vibe.CompactonArcClosureAndFiniteDensityBareU.thm_cacf_channel_mixing_parity_breaking_separation)
]

/-- `Vibe.RelativisticSpinOrbitBandsMagnetismD4` (4 headline theorems). -/
private def manifest_RelativisticSpinOrbitBandsMagnetismD4 : List Unit := [
  checkHeadline (@Vibe.RelativisticSpinOrbitBandsMagnetismD4.thm_rsbm_thomas_precession_and_dirac_spin_orbit_half),
  checkHeadline (@Vibe.RelativisticSpinOrbitBandsMagnetismD4.thm_rsbm_d3_d4_bloch_band_and_peierls_gap),
  checkHeadline (@Vibe.RelativisticSpinOrbitBandsMagnetismD4.thm_rsbm_heisenberg_fm_afm_magnon_dispersion),
  checkHeadline (@Vibe.RelativisticSpinOrbitBandsMagnetismD4.thm_rsbm_weizsacker_binding_peak_and_fissility_threshold)
]

/-- `Vibe.FreeWillArchitectures3434` (6 headline theorems). -/
private def manifest_FreeWillArchitectures3434 : List Unit := [
  checkHeadline (@Vibe.FreeWillArchitectures3434.thm_fwa_open_sink_counterfactual_and_epistemic_openness),
  checkHeadline (@Vibe.FreeWillArchitectures3434.thm_fwa_iso_action_local_unitary_choice_invariants),
  checkHeadline (@Vibe.FreeWillArchitectures3434.thm_fwa_pre_decoherence_coherent_valence_steering),
  checkHeadline (@Vibe.FreeWillArchitectures3434.thm_fwa_gisin_polchinski_signaling_and_martingale_repair),
  checkHeadline (@Vibe.FreeWillArchitectures3434.thm_fwa_two_boundary_authorship_and_paradox_boundary),
  checkHeadline (@Vibe.FreeWillArchitectures3434.thm_fwa_comparative_invariant_classification_and_axiom_e)
]

/-- `Vibe.SpectralRadiusFullSurvivorClosure` (3 headline theorems). -/
private def manifest_SpectralRadiusFullSurvivorClosure : List Unit := [
  checkHeadline (@Vibe.SpectralRadiusFullSurvivorClosure.thm_srfs_tightened_spectral_bracket_and_norm_bound),
  checkHeadline (@Vibe.SpectralRadiusFullSurvivorClosure.thm_srfs_remaining_six_survivors_killed_over_reals),
  checkHeadline (@Vibe.SpectralRadiusFullSurvivorClosure.thm_srfs_complete_seventeen_algebraic_closure_over_reals)
]

/-- `Vibe.MultiAxisCompactonClosure` (3 headline theorems). -/
private def manifest_MultiAxisCompactonClosure : List Unit := [
  checkHeadline (@Vibe.MultiAxisCompactonClosure.thm_macc_finite_support_100pct_s1_exclusion),
  checkHeadline (@Vibe.MultiAxisCompactonClosure.thm_macc_bare_u_l2_parabolic_and_band_no_eigenstate),
  checkHeadline (@Vibe.MultiAxisCompactonClosure.thm_macc_triality_plaquette_and_u2_szegedy_gap)
]

/-- `Vibe.SpontaneousBoundaryNucleation3434` (4 headline theorems). -/
private def manifest_SpontaneousBoundaryNucleation3434 : List Unit := [
  checkHeadline (@Vibe.SpontaneousBoundaryNucleation3434.thm_sbn_bare_u_spontaneous_nucleation_obstruction),
  checkHeadline (@Vibe.SpontaneousBoundaryNucleation3434.thm_sbn_cooperative_nucleation_threshold_and_absorbing_basin),
  checkHeadline (@Vibe.SpontaneousBoundaryNucleation3434.thm_sbn_hyperbolic_18x_cooling_vs_flat_d4_overheating),
  checkHeadline (@Vibe.SpontaneousBoundaryNucleation3434.thm_sbn_emergent_ssa_laminar_blanket_and_tier_c_boundary.{0, 0})
]

/-- `Vibe.BareUStabilizationAndSyndromeProtection3434` (3 headline theorems). -/
private def manifest_BareUStabilizationAndSyndromeProtection3434 : List Unit := [
  checkHeadline (@Vibe.BareUStabilizationAndSyndromeProtection3434.thm_busp_bare_u_commutant_obstruction_and_no_self_reset),
  checkHeadline (@Vibe.BareUStabilizationAndSyndromeProtection3434.thm_busp_unassisted_bare_u_dynamical_code_and_syndrome_separation),
  checkHeadline (@Vibe.BareUStabilizationAndSyndromeProtection3434.thm_busp_bare_u_plus_open_sink_autonomous_recovery_closure)
]

/-- `Vibe.HyperbolicQLDPCDistanceScaling3434` (3 headline theorems). -/
private def manifest_HyperbolicQLDPCDistanceScaling3434 : List Unit := [
  checkHeadline (@Vibe.HyperbolicQLDPCDistanceScaling3434.thm_hqds_cusp_torus_upper_ceiling_and_unexpanded_bottleneck),
  checkHeadline (@Vibe.HyperbolicQLDPCDistanceScaling3434.thm_hqds_congruence_systolic_distance_growth_and_guth_lubotzky_bridge),
  checkHeadline (@Vibe.HyperbolicQLDPCDistanceScaling3434.thm_hqds_exact_tower_distance_and_k_d_squared_scaling_certificates)
]

/-- `Vibe.CorrelatedNoiseThreshold3434` (3 headline theorems). -/
private def manifest_CorrelatedNoiseThreshold3434 : List Unit := [
  checkHeadline (@Vibe.CorrelatedNoiseThreshold3434.thm_cnt_local_correlated_fault_threshold_and_exponential_suppression),
  checkHeadline (@Vibe.CorrelatedNoiseThreshold3434.thm_cnt_markovian_temporal_correlation_effective_rate),
  checkHeadline (@Vibe.CorrelatedNoiseThreshold3434.thm_cnt_long_range_nonlocal_correlation_breakdown_control)
]

/-- `Vibe.VirtualS1FibrationAndQuantumPushforward3434` (3 headline theorems). -/
private def manifest_VirtualS1FibrationAndQuantumPushforward3434 : List Unit := [
  checkHeadline (@Vibe.VirtualS1FibrationAndQuantumPushforward3434.thm_vfqp_virtual_s1_fibration_cover_untwists_q8_parities),
  checkHeadline (@Vibe.VirtualS1FibrationAndQuantumPushforward3434.thm_vfqp_growing_injectivity_radius_and_girth_separation),
  checkHeadline (@Vibe.VirtualS1FibrationAndQuantumPushforward3434.thm_vfqp_non_markovian_quantum_pushforward_kraus_and_blp)
]

/-- `Vibe.CyclotomicBornSubgroupAndEinselection3434` (3 headline theorems). -/
private def manifest_CyclotomicBornSubgroupAndEinselection3434 : List Unit := [
  checkHeadline (@Vibe.CyclotomicBornSubgroupAndEinselection3434.thm_cbe_cyclotomic_m3_equivariance_excludes_non_born_power_laws),
  checkHeadline (@Vibe.CyclotomicBornSubgroupAndEinselection3434.thm_cbe_frame_function_orthogonality_uniqueness_r3),
  checkHeadline (@Vibe.CyclotomicBornSubgroupAndEinselection3434.thm_cbe_many_dock_decoherence_einselection_and_product_concentration)
]

/-- `Vibe.MagneticChernHallAndHuskLandau3434` (3 headline theorems). -/
private def manifest_MagneticChernHallAndHuskLandau3434 : List Unit := [
  checkHeadline (@Vibe.MagneticChernHallAndHuskLandau3434.thm_mchl_fhs_plaquette_gauge_invariance_and_chern_quantization),
  checkHeadline (@Vibe.MagneticChernHallAndHuskLandau3434.thm_mchl_diophantine_tknn_hofstadter_gap_labeling),
  checkHeadline (@Vibe.MagneticChernHallAndHuskLandau3434.thm_mchl_dynamical_ampere_flux_and_landau_degeneracy)
]

/-- `Vibe.SpeciousPresentQualiaAndAgencyGate3434` (4 headline theorems). -/
private def manifest_SpeciousPresentQualiaAndAgencyGate3434 : List Unit := [
  checkHeadline (@Vibe.SpeciousPresentQualiaAndAgencyGate3434.thm_spqa_reversible_specious_present_temporal_binding),
  checkHeadline (@Vibe.SpeciousPresentQualiaAndAgencyGate3434.thm_spqa_r8_quality_subspace_opponent_and_consonance_orbits),
  checkHeadline (@Vibe.SpeciousPresentQualiaAndAgencyGate3434.thm_spqa_neutral_fiber_structured_attractor_separation),
  checkHeadline (@Vibe.SpeciousPresentQualiaAndAgencyGate3434.thm_spqa_bare_u_compilation_obstruction_and_observer_independent_gate)
]

/-- Complete `1,525`-theorem manifest aggregator summing ALL `209` theorem-bearing `Vibe` manifest lists. -/
public def vibeHeadlineManifestCount : Nat :=
  manifest_Tone.length +
  manifest_Algebra.length +
  manifest_Rule.length +
  manifest_Geometry.length +
  manifest_Gauge.length +
  manifest_Limits.length +
  manifest_SchurGap.length +
  manifest_Uniqueness4D.length +
  manifest_CoxeterTransport.length +
  manifest_FockBeat.length +
  manifest_Chirality.length +
  manifest_CuspGrowth.length +
  manifest_Quantum.length +
  manifest_BreakthroughAlgebra.length +
  manifest_Countermodels.length +
  manifest_ParityUniqueness.length +
  manifest_CausalFoliation.length +
  manifest_SpectralSharp.length +
  manifest_BallisticDoublon.length +
  manifest_HolographicCode.length +
  manifest_HolographicCodeExt.length +
  manifest_D4MassGap.length +
  manifest_D4MassGapExt.length +
  manifest_SpectralSharpExt.length +
  manifest_CompositeTrion.length +
  manifest_DynamicalHolography.length +
  manifest_UniversalityObstructions.length +
  manifest_StandardModelCore.length +
  manifest_StandardModelMathlib.length +
  manifest_LogicEmergence.length +
  manifest_PlebanskiDarkFlux.length +
  manifest_ChiralUniversality.length +
  manifest_HolographicCodes.length +
  manifest_TracklessEmergence.length +
  manifest_SpectralAndContours.length +
  manifest_LineScattering.length +
  manifest_NoContraction.length +
  manifest_PairRules.length +
  manifest_PartitionedStep.length +
  manifest_QuantumBoundary.length +
  manifest_QuantumGates.length +
  manifest_QuantumMemory.length +
  manifest_SimulationContract.length +
  manifest_WireInvariant.length +
  manifest_Compute_Association.length +
  manifest_Compute_BeatLink.length +
  manifest_Compute_Boundary.length +
  manifest_Compute_Canon.length +
  manifest_Compute_Charge.length +
  manifest_Compute_CoverDistance.length +
  manifest_Compute_Devices.length +
  manifest_Compute_FiniteInteractionSpecies.length +
  manifest_Compute_FiniteInteractionWire.length +
  manifest_Compute_Frontier.length +
  manifest_Compute_GateSetRank.length +
  manifest_Compute_KleeneCertificates.length +
  manifest_Compute_LineScatteringExt.length +
  manifest_Compute_LinesMeetOnce.length +
  manifest_Compute_Lumpability.length +
  manifest_Compute_MeshNoGo.length +
  manifest_Compute_PairRuleLink.length +
  manifest_Compute_QuantumCoarse.length +
  manifest_Compute_QuantumWalk.length +
  manifest_Compute_Resonance.length +
  manifest_Compute_Round.length +
  manifest_Compute_RuleCensus.length +
  manifest_Compute_SecondOrderZ3.length +
  manifest_Compute_SelectSteer.length +
  manifest_Compute_Selection.length +
  manifest_Compute_SpeciesTransport.length +
  manifest_Compute_SpinOneQ2R.length +
  manifest_Compute_ReversibleCounter3434.length +
  manifest_Compute_CounterRay3434.length +
  manifest_Compute_BennettCounter3434.length +
  manifest_Compute_CounterUniversality3434.length +
  manifest_Compute_Coxeter3434.length +
  manifest_Compute_CoxeterOrbit3434.length +
  manifest_Compute_FiniteInteraction3434.length +
  manifest_Compute_LineEmbedding3434.length +
  manifest_Compute_Associative3434.length +
  manifest_CanonicalUVRule.length +
  manifest_FullSymmetryAndMinState.length +
  manifest_Fock_NineRoleState.length +
  manifest_FoundationalKernelClosure.length +
  manifest_BornAndZeno.length +
  manifest_MultiBodyPersistence3434.length +
  manifest_TracklessAndSpectralClosure.length +
  manifest_StandardModelPrecision.length +
  manifest_FlavorAndHiggsClosure.length +
  manifest_LorentzYMUnimodularCC.length +
  manifest_UVFlavorExperience.length +
  manifest_LorentzBoost.length +
  manifest_YMSymanzikMC.length +
  manifest_BareCoupling.length +
  manifest_DynamicalCC.length +
  manifest_DiscreteFlavor.length +
  manifest_EmpiricalValence.length +
  manifest_LorentzPoincare.length +
  manifest_YMContinuumReduction.length +
  manifest_D4PerturbationCoupling.length +
  manifest_CosmoBackreaction.length +
  manifest_YukawaHierarchy.length +
  manifest_QualiaIndependence.length +
  manifest_SpectralAlgebraicity.length +
  manifest_CurvedHoneycombBridge.length +
  manifest_NonlinearGravityGR.length +
  manifest_CosmoDarkSector.length +
  manifest_DynSMGAndQCD.length +
  manifest_ModularFlavorHiggs.length +
  manifest_BellVacuumAtomic.length +
  manifest_InducedUVAndQualia.length +
  manifest_MultiscaleHierarchies.length +
  manifest_BareUMultiBodySpin1.length +
  manifest_SpectralBlockMassGap.length +
  manifest_LorentzCurvedQFTUV.length +
  manifest_NonlinearReggeEvaporation.length +
  manifest_BaryogenesisNeutrinoSMG.length +
  manifest_InflationDarkMatterCosmo.length +
  manifest_ManyElectronBCSHydro.length +
  manifest_BornWaveguideHardwareClosure.length +
  manifest_ExperientialUnityBoundary.length +
  manifest_DynamicalQECAndGaugeClosure.length +
  manifest_DynamicalQuantumLinkQCA.length +
  manifest_RelativisticDiracAndBoundaryQEC.length +
  manifest_TractableFrontiersClosure.length +
  manifest_QuantumGravityBlackHoleEvap.length +
  manifest_ChiralSMGHiggsStrongCP.length +
  manifest_MeasurementCollapseAndSphaleronBaryogenesis.length +
  manifest_DynamicalGauge3D4DSU3.length +
  manifest_CurvedHoneycombDiracWalk.length +
  manifest_DynamicalFermionGaugeBinding.length +
  manifest_UnifiedLinkBeatAndBellTransport.length +
  manifest_LoopLorentzProtectionAndHierarchy.length +
  manifest_AutonomousLocal4DQEC.length +
  manifest_EmpiricalHumanEEGValidation.length +
  manifest_CanonicalLinkRuleAndAutonomousBell.length +
  manifest_AllLoopLorentzAndScaleHierarchy.length +
  manifest_DynamicalHorizonEntropySink.length +
  manifest_MultiCohortHumanEEGAndPCI.length +
  manifest_SpinEntangledOpenPlaneBellAndLocalPlaqQCA.length +
  manifest_FullTwoLoopQEDAndLorentzianWickProtection.length +
  manifest_Bulk3434AutonomousQECAndThermalHorizon.length +
  manifest_CrossLabHumanEEGAndAnesthesiaReplication.length +
  manifest_DiscreteFlavorCouplingsAndStrongCP.length +
  manifest_NonPerturbative4DGravityYangMillsAndChiralSMG.length +
  manifest_CosmologyRealDataAndBaryogenesis.length +
  manifest_ReversibleFluidicAndHoneycombPulseComputer.length +
  manifest_Open3DGaugeQCAAndCollimatedBell.length +
  manifest_Coupled3DChiralSMGAndGaugeBackreaction.length +
  manifest_ContinuumD4YangMillsScalingAndReggeRG.length +
  manifest_D4YangMillsMassGapAnd24CellGauge.length +
  manifest_ChiralGaugeSMGAndNonPertLorentz.length +
  manifest_EPRLQuantumGravityAndUnitaryCollapse.length +
  manifest_Toric4DMemoryAndDynamicalLinkBell.length +
  manifest_D4ReflectionPositivityAndQuantumLinkDTheory.length +
  manifest_Wall2ToronCurvaturePolymerAnd3DYangMills.length +
  manifest_SO5QuantumLinkSignAnd5DCoulomb.length +
  manifest_WilsonFlowJacobianAndPolchinskiLSI.length +
  manifest_D3D4BlockMassGapAnd3DBalabanBridge.length +
  manifest_OsterwalderSchraderContinuumMassGap.length +
  manifest_HyperbolicHierarchyAndD4Matching.length +
  manifest_ModularFlavorSeesawAndStrongCPRGE.length +
  manifest_CollapseBoundsAnd3DSphaleron.length +
  manifest_DarkSectorAndJointCosmology.length +
  manifest_HumanSleepStageUnityAndValence.length +
  manifest_BareSubstrateKinematicsAndIsotropy.length +
  manifest_LorentzianEPRLAndDynamicalCollapse.length +
  manifest_HyperbolicDenseGaugeAndDualPeterWeyl.length +
  manifest_D4SU3GlueballAndRishonQuantumLink.length +
  manifest_DynamicalChiralGaugeSMGAndLorentzianQFT.length +
  manifest_Ternary4DAutonomousQECAndNonAbelianBell.length +
  manifest_D4SU3ContinuumScalingAndMultiStarGap.length +
  manifest_CyclotomicBoundStatesAndCompactonThreshold.length +
  manifest_HyperbolicTernaryQLDPCAndD4Isoperimetry.length +
  manifest_HurwitzCompositionAlgebra.length +
  manifest_UniformSteinbergContoursAndCatalystFreeCA.length +
  manifest_HyperbolicGreedyRoutingAndLocalWF4Coin.length +
  manifest_RACGCartierFoataBijectionAndCensus.length +
  manifest_SpectralDepth4Bracket.length +
  manifest_D4BalabanCoercivityAndIntegratedArmGap.length +
  manifest_DistributedAssociativeMemory3434.length +
  manifest_MultiscaleHyperbolicSimulation.length +
  manifest_HyperbolicMorphismsAndDistortion.length +
  manifest_DiscreteToContinuousHomomorphism.length +
  manifest_BulkToHorosphereProjection.length +
  manifest_DynamicalGaugeFermionScattering3D.length +
  manifest_CoupledReggeGravityWaves4D.length +
  manifest_UnitaryOpenSinkAgency3434.length +
  manifest_ChiralGaugeSMG4D.length +
  manifest_BornMeasureUniqueness3434.length +
  manifest_InducedCouplingAndDiscreteFlavor3434.length +
  manifest_MorseFibrationAndSubgroupDistillation3434.length +
  manifest_SixUniverseKaluzaKleinAblation.length +
  manifest_BoundarylessHyperbolic4Manifolds3434.length +
  manifest_CountingSignatureCasimirSuperfluid3434.length +
  manifest_SpectralSurvivorKillAndExactB2Distance.length +
  manifest_CompactonArcClosureAndFiniteDensityBareU.length +
  manifest_RelativisticSpinOrbitBandsMagnetismD4.length +
  manifest_FreeWillArchitectures3434.length +
  manifest_SpectralRadiusFullSurvivorClosure.length +
  manifest_MultiAxisCompactonClosure.length +
  manifest_SpontaneousBoundaryNucleation3434.length +
  manifest_BareUStabilizationAndSyndromeProtection3434.length +
  manifest_HyperbolicQLDPCDistanceScaling3434.length +
  manifest_CorrelatedNoiseThreshold3434.length +
  manifest_VirtualS1FibrationAndQuantumPushforward3434.length +
  manifest_CyclotomicBornSubgroupAndEinselection3434.length +
  manifest_MagneticChernHallAndHuskLandau3434.length +
  manifest_SpeciousPresentQualiaAndAgencyGate3434.length
