//! Standard `clap` CLI arguments shared across Vibe Rust verification engines.
//! Preserves `--mode smoke|full`, `--smoke`, `--full`, and `--out <path>`.

use clap::Parser;

/// Standard CLI options supporting both `--mode smoke|full` and `--smoke`/`--full` flags.
#[derive(Parser, Debug, Clone)]
pub struct RunArgs {
    /// Execution mode (`smoke` or `full`).
    #[arg(long)]
    pub mode: Option<String>,

    /// Shorthand for `--mode smoke`.
    #[arg(long, default_value_t = false)]
    pub smoke: bool,

    /// Shorthand for `--mode full`.
    #[arg(long, default_value_t = false)]
    pub full: bool,

    /// Optional output JSON path (writes to stdout or default path when omitted).
    #[arg(long)]
    pub out: Option<String>,
}

impl RunArgs {
    /// Resolves whether the run is smoke mode given the crate's default (`default_smoke`).
    pub fn is_smoke(&self, default_smoke: bool) -> bool {
        if self.smoke {
            return true;
        }
        if self.full {
            return false;
        }
        if let Some(m) = &self.mode {
            return m.eq_ignore_ascii_case("smoke");
        }
        default_smoke
    }
}
