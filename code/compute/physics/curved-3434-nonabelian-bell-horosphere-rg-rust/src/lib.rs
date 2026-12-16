#![forbid(unsafe_code)]
#![deny(warnings)]

//! Curved `{3,4,3,4}` Non-Abelian `SU(2)` Bell Survival, Dynamical Meson/Baryon String Breaking,
//! `CurvedFan(3)` Confinement Advantage, Interacting 1-Loop `φ⁴` Horosphere RG, Discrete `AdS_5`
//! BF Bound (`-9/4`), and Bare-`U` Unconfined Negative Control.
//!
//! Strictly deterministic (`zero rand / PRNG`, zero `HashMap`/`HashSet`),
//! `#![forbid(unsafe_code)]`, `#![deny(warnings)]`.

pub mod ads_and_bare_u;
pub mod interacting_horosphere_rg;
pub mod nonabelian_curved_vs_flat;
pub mod nonabelian_gauge_matter;
pub mod nonabelian_many_body_bell;

use std::fs;
use std::path::Path;

use base::json::to_pretty_json_deterministic;
use clap::Parser;
use serde::Serialize;
use sha2::{Digest, Sha256};

use crate::ads_and_bare_u::{run_ads_bf_and_bare_u_control_audit, AdsBfAndBareUControlAudit};
use crate::interacting_horosphere_rg::{
    run_interacting_horosphere_audit, InteractingHorosphereAudit,
};
use crate::nonabelian_curved_vs_flat::{
    run_nonabelian_curved_vs_flat_audit, NonAbelianCurvedVsFlatAudit,
};
use crate::nonabelian_gauge_matter::{
    run_nonabelian_vertex_and_hinge_audit, NonAbelianVertexAndHingeAudit,
};
use crate::nonabelian_many_body_bell::{
    run_nonabelian_many_body_bell_audit, NonAbelianManyBodyBellAudit,
};

#[derive(Debug, Parser)]
#[command(name = "curved-3434-nonabelian-bell-horosphere-rg-rust")]
struct CliArgs {
    /// Emit JSON report to stdout (default behavior).
    #[arg(long, default_value_t = false)]
    json: bool,
    /// Run in fast smoke mode.
    #[arg(long, default_value_t = false)]
    smoke: bool,
    /// Run in full mode.
    #[arg(long, default_value_t = false)]
    full: bool,
    /// Explicit mode ("smoke" or "full").
    #[arg(long)]
    mode: Option<String>,
    /// Optional output path for JSON report (`--output` preferred, `--out` accepted as alias).
    #[arg(long = "output", alias = "out")]
    output: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
pub struct AuditPayload {
    pub crate_name: String,
    pub mode: String,
    pub nonabelian_vertex_and_hinge: NonAbelianVertexAndHingeAudit,
    pub nonabelian_many_body_bell: NonAbelianManyBodyBellAudit,
    pub nonabelian_curved_vs_flat: NonAbelianCurvedVsFlatAudit,
    pub interacting_horosphere: InteractingHorosphereAudit,
    pub ads_bf_and_bare_u_control: AdsBfAndBareUControlAudit,
    pub all_checks_passed: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct AuditEnvelope {
    pub payload: AuditPayload,
    pub payload_sha256: String,
}

pub fn run_suite(smoke: bool) -> AuditEnvelope {
    let p1 = run_nonabelian_vertex_and_hinge_audit(smoke);
    let p2 = run_nonabelian_many_body_bell_audit(smoke);
    let p3 = run_nonabelian_curved_vs_flat_audit(smoke);
    let p4 = run_interacting_horosphere_audit(smoke);
    let p5 = run_ads_bf_and_bare_u_control_audit(smoke);
    let all_checks_passed = p1.passed && p2.passed && p3.passed && p4.passed && p5.passed;

    let payload = AuditPayload {
        crate_name: "curved-3434-nonabelian-bell-horosphere-rg-rust".to_string(),
        mode: if smoke { "smoke" } else { "full" }.to_string(),
        nonabelian_vertex_and_hinge: p1,
        nonabelian_many_body_bell: p2,
        nonabelian_curved_vs_flat: p3,
        interacting_horosphere: p4,
        ads_bf_and_bare_u_control: p5,
        all_checks_passed,
    };

    let payload_json =
        to_pretty_json_deterministic(&payload).expect("payload serializes deterministically");
    let mut hasher = Sha256::new();
    hasher.update(payload_json.as_bytes());
    let payload_sha256 = format!("{:x}", hasher.finalize());

    AuditEnvelope {
        payload,
        payload_sha256,
    }
}

pub fn run_cli() {
    let args = CliArgs::parse();
    let smoke = match args.mode.as_deref() {
        Some("smoke") => true,
        Some("full") => false,
        Some(other) => panic!("unsupported --mode {other} (expected smoke or full)"),
        None => args.smoke && !args.full,
    };
    let envelope = run_suite(smoke);
    let json = to_pretty_json_deterministic(&envelope).expect("envelope serializes");
    if let Some(output_path) = args.output {
        if let Some(parent) = Path::new(&output_path).parent() {
            if !parent.as_os_str().is_empty() {
                fs::create_dir_all(parent).expect("create parent directory");
            }
        }
        fs::write(&output_path, &json).expect("write results.json");
        eprintln!(
            "wrote {} (mode={}, all_checks_passed={}, payload_sha256={})",
            output_path,
            envelope.payload.mode,
            envelope.payload.all_checks_passed,
            envelope.payload_sha256
        );
    } else {
        print!("{json}");
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_nonabelian_hinge_gauss() {
        let a = run_nonabelian_vertex_and_hinge_audit(false);
        assert!(a.passed, "non-Abelian hinge Gauss audit failed: {a:?}");
        assert_eq!(a.bare_hinge_hilbert_dim, 800_000);
        assert!(a.hinge_qca_unitarity_err_singlet < 1e-13);
        assert!(a.hinge_qca_gauss_comm_err_singlet < 1e-13);
        assert!(a.hinge_qca_gauss_comm_err_nonsinglet < 1e-13);
        assert!(a.plaquette_noncommutator_norm_singlet > 0.05);
    }

    #[test]
    fn test_su2_bell_string_breaking() {
        let b = run_nonabelian_many_body_bell_audit(false);
        assert!(b.passed, "SU(2) Bell string-breaking audit failed");
        assert_eq!(b.bare_color_bulk_dim, 3_200_000);
        assert_eq!(b.su2_gauss_invariant_bulk_dim, 139);
        assert_eq!(b.bell_plus_bulk_sector_dim, 556);
        assert!(b.max_basis_gauss_residual < 1e-14);
        assert!(b.max_operator_subspace_leakage < 1e-13);
        assert!(b.confined_benchmark.avg_horodecki_chsh > 2.75);
        assert!(b.confined_benchmark.avg_garg_mermin_eta_90 > 2.26);
        assert!(b.broken_benchmark.avg_horodecki_chsh < 1.0);
        assert!(b.max_meson_baryon_partition_err < 1e-12);
        assert_eq!(b.u1_cluster_b_benchmark.full_bulk_hilbert_dim, 32_768);
        assert_eq!(b.u1_cluster_b_benchmark.gauss_invariant_bulk_dim, 67);
    }

    #[test]
    fn test_curved_fan_vs_flat_strip() {
        let st = run_nonabelian_curved_vs_flat_audit(false);
        assert!(st.passed, "curved-fan vs flat-strip audit failed");
        assert_eq!(st.curved_fan3_su2_sector_dim, 883);
        assert_eq!(st.flat_strip3_su2_sector_dim, 169);
        assert_eq!(st.curved_fan4_u1_sector_dim, 153);
        assert_eq!(st.flat_strip4_u1_sector_dim, 55);
        assert!(st.l1_exact_dense_cross_check_err < 1e-13);
        assert!(st.u1_l4_gap_rel_advantage > 0.67);
        assert!(st.length_scan_g2[2].su2_gap_rel_advantage > 0.64);
        assert!(st.length_scan_g2[2].su2_gap_diff_curved_minus_flat > 0.8);
    }

    #[test]
    fn test_horosphere_phi4_rg() {
        let h = run_interacting_horosphere_audit(false);
        assert!(h.passed, "interacting horosphere phi^4 RG audit failed");
        assert!(h.full_bz_volume_check_err < 1e-13);
        assert!(h.full_bz_aniso_d1_refinement_rel_err < 0.01);
        assert!(h.full_bz_aniso_d2_refinement_rel_err < 0.01);
        assert!(
            h.full_bz_rows[0]
                .full_bz_isotropy_gain_d3_18_over_z3
                .expect("D=0 full-BZ isotropy gain")
                > 25.0
        );
        assert!(
            h.full_bz_rows[1]
                .full_bz_isotropy_gain_d3_18_over_z3
                .expect("D=1 full-BZ isotropy gain")
                > 900.0
        );
        assert!(
            h.full_bz_rows[2]
                .full_bz_isotropy_gain_d3_18_over_z3
                .expect("D=2 full-BZ isotropy gain")
                > 30_000.0
        );
    }

    #[test]
    fn test_ads5_bf_and_bare_u_control() {
        let a = run_ads_bf_and_bare_u_control_audit(false);
        assert!(a.passed, "AdS_5 BF and bare-U negative control audit failed");
        assert_eq!(a.coxeter_3434_shells_r0_to_r2, vec![1, 24, 456]);
        assert_eq!(a.coxeter_3434_ball_r2, 481);
        assert!((a.bf_bound_exact - (-2.25)).abs() < 1e-15);
        assert!(a.bare_u_unconfined_control.iter().all(|r| !r.violates_bell));
    }

    #[test]
    fn test_bit_exact_determinism_smoke_and_full() {
        let s1 = run_suite(true);
        let s2 = run_suite(true);
        assert!(s1.payload.all_checks_passed);
        assert_eq!(s1.payload_sha256, s2.payload_sha256);

        let f1 = run_suite(false);
        let f2 = run_suite(false);
        assert!(f1.payload.all_checks_passed);
        assert_eq!(f1.payload_sha256, f2.payload_sha256);
        assert_ne!(s1.payload_sha256, f1.payload_sha256);
    }
}
