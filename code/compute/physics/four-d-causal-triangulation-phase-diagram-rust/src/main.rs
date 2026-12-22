#![forbid(unsafe_code)]
#![deny(warnings)]

//! CLI entry point for the 4D Lorentzian CDT phase diagram pure-Rust laboratory.
//! Supports `--mode smoke|full`, `--smoke`, `--full`, and `--out` / `--output <path>`.

use base::json::to_pretty_json_deterministic;
use clap::Parser;
use four_d_causal_triangulation_phase_diagram_rust::experiments::run_full_laboratory;
use sha2::{Digest, Sha256};
use std::fs;
use std::path::PathBuf;

/// CLI flags matching `task/reproduce.sh` (`--mode smoke|full`, `--smoke`, `--full`, `--out`/`--output`).
#[derive(Parser, Debug, Clone)]
struct CliArgs {
    /// Execution mode (`smoke` or `full`).
    #[arg(long)]
    mode: Option<String>,

    /// Shorthand for `--mode smoke`.
    #[arg(long, default_value_t = false)]
    smoke: bool,

    /// Shorthand for `--mode full`.
    #[arg(long, default_value_t = false)]
    full: bool,

    /// Output JSON file path (defaults to `data/results-smoke.json` or `data/results-full.json`).
    #[arg(long, alias = "output")]
    out: Option<String>,
}

impl CliArgs {
    fn is_smoke(&self) -> bool {
        if self.smoke {
            return true;
        }
        if self.full {
            return false;
        }
        if let Some(ref m) = self.mode {
            return m.eq_ignore_ascii_case("smoke");
        }
        true
    }
}

fn main() {
    let args = CliArgs::parse();
    let is_smoke = args.is_smoke();
    let report = run_full_laboratory(is_smoke);
    let json = to_pretty_json_deterministic(&report)
        .expect("deterministic finite JSON serialization failed");
    let digest = format!("{:x}", Sha256::digest(json.as_bytes()));

    let out_path = if let Some(ref p) = args.out {
        PathBuf::from(p)
    } else if is_smoke {
        PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("data")
            .join("results-smoke.json")
    } else {
        PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("data")
            .join("results-full.json")
    };

    if let Some(parent) = out_path.parent() {
        if !parent.as_os_str().is_empty() {
            fs::create_dir_all(parent).expect("failed to create output directory");
        }
    }
    fs::write(&out_path, &json).expect("failed to write JSON report");

    println!(
        "four-d-causal-triangulation-phase-diagram-rust mode={} out={} sha256={}",
        report.mode,
        out_path.display(),
        digest
    );
}
