#!/usr/bin/env bash
# Single-command referee reproducibility runner for Vibe Theory.
# Works inside the Docker reproducibility capsule or directly on a host checkout.

set -euo pipefail

# Allow interactive shells and Devcontainer keepalive when invoked as Docker ENTRYPOINT.
if [ "$#" -gt 0 ]; then
  case "$1" in
    bash|/bin/bash|sh|/bin/sh|sleep)
      exec "$@"
      ;;
  esac
fi

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${ROOT_DIR}"

# Put standard elan and cargo bin directories on PATH when installed.
if [ -n "${ELAN_HOME:-}" ] && [ -d "${ELAN_HOME}/bin" ]; then
  PATH="${ELAN_HOME}/bin:${PATH}"
elif [ -d "${HOME:-}/.elan/bin" ]; then
  PATH="${HOME}/.elan/bin:${PATH}"
fi
if [ -n "${CARGO_HOME:-}" ] && [ -d "${CARGO_HOME}/bin" ]; then
  PATH="${CARGO_HOME}/bin:${PATH}"
elif [ -d "${HOME:-}/.cargo/bin" ]; then
  PATH="${HOME}/.cargo/bin:${PATH}"
fi
export PATH

DEFAULT_RUST_CRATES=(
  "dynamical-qec-gauge-rust"
  "experiential-unity-boundary-rust"
  "bare-u-multibody-spin1-rust"
  "spectral-block-massgap-rust"
  "lorentz-curved-qft-uv-rust"
  "nonlinear-regge-evap-rust"
  "baryo-neutrino-smg-rust"
  "inflation-dm-cosmo-rust"
  "many-electron-bcs-hydro-rust"
  "born-waveguide-hw-rust"
  "dynamical-quantum-link-rust"
  "relativistic-dirac-qec-rust"
  "tractable-frontiers-rust"
  "quantum-gravity-bh-rust"
  "chiral-smg-higgs-cp-rust"
  "measurement-sphaleron-rust"
  "gauge-3d4d-su3-qca-rust"
  "curved-honeycomb-dirac-rust"
  "dynamical-fermion-gauge-binding-rust"
  "unified-link-bell-qca-rust"
  "loop-lorentz-curvature-rust"
  "autonomous-local-4d-qec-rust"
  "empirical-human-eeg-rust"
  "canonical-link-autonomous-bell-rust"
  "all-loop-lorentz-hierarchy-rust"
  "dynamical-horizon-entropy-sink-rust"
  "multicohort-human-eeg-pci-rust"
  "spin-entangled-open2d-plaq-qca-rust"
  "full-twoloop-qed-lorentzian-rust"
  "bulk3434-qec-thermal-horizon-rust"
  "crosslab-human-eeg-replication-rust"
  "discrete-flavor-couplings-strongcp-rust"
  "nonpert-4d-gravity-ym-chiral-rust"
  "cosmology-realdata-baryogenesis-rust"
  "reversible-fluidic-pulse-rust"
  "open3d-gauge-bell-qca-rust"
  "coupled-3d-chiral-smg-rust"
  "continuum-d4-ym-regge-rust"
  "d4-ym-massgap-vibe-rust"
  "chiral-gauge-smg-lorentz-rust"
  "eprl-qg-unitary-collapse-rust"
  "toric4d-memory-dynbell-rust"
  "d4-rp-quantum-link-dtheory-rust"
  "wall2-toron-polymer-3dym-rust"
  "so5-qlm-sign-5d-coulomb-rust"
  "wilson-flow-jacobian-polchinski-rust"
  "d3-d4-block-massgap-3d-balaban-rust"
  "os-continuum-massgap-audit-rust"
  "hyperbolic-hierarchy-d4-matching-rust"
  "modular-flavor-seesaw-strongcp-rust"
  "collapse-bounds-3d-sphaleron-rust"
  "dark-sector-joint-cosmology-rust"
  "human-sleep-unity-valence-rust"
  "bare-substrate-kinematics-rust"
  "lorentzian-eprl-dynamical-collapse-rust"
  "hyperbolic-dense-gauge-peterweyl-rust"
  "d4-su3-glueball-rishon-qlm-rust"
  "dynamical-chiral-smg-lorentzian-rust"
  "ternary-4d-qec-nonabelian-bell-rust"
  "d4-su3-continuum-multistar-rust"
  "hyperbolic-routing-ads-rust"
  "spectral-survivor-elim-rust"
  "d4-balaban-su3-scaling-rust"
  "bulk-horosphere-projection-rust"
  "dynamical-gauge-fermion-3d-rust"
  "coupled-regge-gravity-4d-rust"
  "unitary-open-sink-agency-rust"
  "chiral-gauge-smg-4d-rust"
  "born-measure-uniqueness-rust"
  "induced-coupling-flavor-3434-rust"
  "morse-fibration-distillation-rust"
  "six-universe-kk-ablation-rust"
  "boundaryless-4manifolds-3434-rust"
  "counting-signature-casimir-superfluid-rust"
  "spectral-survivor-b2-exact-rust"
  "compacton-arc-finite-density-rust"
  "spin-orbit-bands-magnetism-d4-rust"
  "spectral-radius-krylov-closure-rust"
  "multi-axis-compacton-closure-rust"
  "spontaneous-boundary-nucleation-rust"
  "bare-u-stabilization-syndrome-rust"
  "hyperbolic-qldpc-distance-scaling-rust"
  "correlated-noise-threshold-rust"
  "virtual-fibration-quantum-pushforward-rust"
  "cyclotomic-born-einselection-rust"
  "magnetic-chern-hall-landau-rust"
  "specious-present-qualia-gate-rust"
  "bare-coupling-rust"
  "bell-vacuum-atomic-rust"
  "cosmo-backreaction-rust"
  "cosmo-desi-dr2-dm-rust"
  "curved-honeycomb-rust"
  "d4-gravity-gr-rust"
  "d4-perturbation-rust"
  "d4-smg-qcd-rust"
  "empirical-valence-rust"
  "flavor-discrete-rust"
  "induced-uv-tomboulis-rust"
  "lorentz-3p1d-rust"
  "lorentz-poincare-rust"
  "modular-flavor-higgs-rust"
  "spectral-depth8-rust"
  "ym-continuum-rust"
  "ym-d4-mc-rust"
  "yukawa-hierarchy-rust"
  "compact-4d-qldpc-rust"
  "circuit-qutrit-qldpc-rust"
  "e8-quant-and-expander-crypto-rust"
  "b17-interval-dobrushin-rust"
  "curved-overlap-delta3-eprl-rust"
  "quenched-lorentz-self-rust"
  "compact-4d-circuit-qldpc-rust"
  "pure-interval-su3-b17-rust"
  "e8-llm-quant-and-lwe-rust"
  "non-amenable-thermo-rust"
  "modular-locality-eprl-rust"
  "spectral-radius-depth8-rust"
  "hyperbolic-bound-states-spin1-rust"
  "chiral-smg-mirror-audit-rust"
  "dark-matter-uv-warp-cc-rust"
  "su3-synthesis-qldpc-surgery-rust"
  "archival-gw-seeg-audit-rust"
  "compact-hyperbolic-thresholds-rust"
  "higher-block-d4-ym-rust"
  "async-covariant-qca-rust"
  "interacting-modular-su2-mirror-rust"
  "curved-eprl-page-sink-rust"
  "warp-hierarchy-eft-closure-rust"
  "potter-hyperbolic-asc-rust"
  "hyperbolic-knowledge-tree-rust"
  "local-negcorr-lorentz-rust"
  "curved-bg-d4-balaban-rust"
  "multi-plaq-gauge-chiral-rust"
  "hyperbolic-qldpc-vaidya-rust"
  "hyperbolic-interaction-net-rust"
  "associative-hyperbolic-inet-rust"
  "chained-hyperbolic-asc-rust"
  "linked-qca-persistent-carrier-rust"
  "unitary-local-lorentz-rust"
  "curved-momentum-d4-rg-rust"
  "backreacting-horizon-systolic-qldpc-rust"
  "hyperbolic-vector-index-rust"
  "coxeter-crdt-dht-rust"
  "reversible-bijective-db-rust"
  "isotropic-rollback-wave-rust"
  "bulk-husk-navigation-rust"
  "dynamical-entanglement-er-epr-rust"
  "ftq-hyperbolic-qutrit-rust"
  "covariant-multiloop-lorentz-rust"
  "canonical-link-base-rust"
  "noncyclic-lorentz-odometer-rust"
  "quantum-darwinism-kms-rust"
  "curved-d4-overlap-a1-rust"
  "d4-plastic-peierls-rust"
  "unquenched-spin7-smg-rust"
  "hyperbolic-radion-flavor-rust"
  "congruence-qldpc-qpu-rust"
  "multiscale-particles-to-atoms-rust"
  "husk-confinement-4p1d-rust"
  "gauss-codazzi-husk-gravity-rust"
  "lorentz-rg-finite-link-rust"
  "yang-mills-crossover-balaban-rust"
  "chiral-overlap-luscher-smg-rust"
  "dynamical-husk-backreaction-rust"
  "parameter-free-yukawa-k19-rust"
  "unified-u-star-composites-rust"
  "real-human-eeg-unity-rust"
  "asymptotic-qldpc-thermo-rust"
  "ym-all-scale-balaban-rust"
  "nonabelian-luscher-smg-rust"
  "nonspherical-bssn-eprl-rust"
  "dynamical-moduli-flavor-rust"
  "renormalized-u-star-ttn-rust"
  "poly-dist-qldpc-loopy-kms-rust"
  "intracranial-ecog-eeg-rust"
  "multiscale-3d-d4-atoms-rust"
  "multiscale-d4-wavelet-amr-rust"
  "multiscale-many-atom-d4-rust"
  "expander-qldpc-nonabelian-quotients-rust"
  "lattice-pi4-witten-4d-smg-rust"
  "live-sl2c-eprl-wave-bssn-rust"
  "modular-ads-ds-uplift-2t-flavor-rust"
  "many-body-ttn-3d-atoms-rust"
  "ym-window-curved-abg-rust"
  "dynamical-4d-self-lorentz-ccep-rust"
  "ym-16to1-fp-ghost-rust"
  "full-24d-eprl-scri-overlap-rust"
  "chiral-4d-extrap-luscher-rust"
  "singleshot-radius3-loopy-rust"
  "beyond-ed-ttn-unitary-a4-rust"
  "flux-cc-yukawa-clinical-rust"
  "iterated-2step-balaban-nonhermitian-fp-rust"
  "mixed-c2-single-shot-4d-qldpc-rust"
  "nonlinear-scri-ringdown-and-delta3-eprl-rust"
  "loopy-3434-order12-spinglass-rust"
  "firstrow-d4-molecules-and-reversible-adjoint-rust"
  "hardware-qpu-breakeven-and-e8-llm-rust"
  "gwosc-o3o4-and-expanded-intracranial-rust"
  "d4-superlog-balaban-existence-rust"
  "d4-loop-bootstrap-sdp-rust"
  "d4-tomboulis-center-vortex-rust"
  "spectral-triple-24cell-rust"
  "d4-perfect-action-and-optimal-blocking-rust"
  "u-star-soliton-collider-rust"
  "holographic-mera-rg-compiler-rust"
  "u-star-uniqueness-classification-rust"
  "e8-metal-neon-llm-engine-rust"
  "d4-purity-qutrit-bootstrap-rust"
  "d4-chiral-su5-pfaffian-rust"
  "d4-hurwitz-o4-wave-lorentz-rust"
  "d4-hawking-page-modular-scaling-rust"
  "measurement-tradeoff-glennie-rust"
  "d4-edge-bosonization-unified-ring-rust"
  "quantum-contextuality-born-gpt-rust"
  "spectral-triple-uniqueness-riccati-rust"
  "fci-anyons-gamow-spectral-radius-rust"
  "upstream-lgt-os-haldane-polyakov-rust"
  "e8-frontier-llm-benchmark-rust"
  "d4-reversible-fdtd-engine-rust"
  "ftq3434-qldpc-threshold-benchmark-rust"
  "chiral-su5-d4-independent-audit-rust"
  "d4-gpu-soliton-lorentz-typicality-rust"
  "cusp-surface-resolvent-rust"
  "d4-ym-measure-provenance-rust"
  "hurwitz-prime-orbit-blocking-rust"
  "reversible-self-veiling-agency-rust"
  "relational-experience-geometry-rust"
  "higher-consciousness-integration-rust"
  "nested-selves-hierarchical-agency-rust"
  "networks-of-mind-capability-dynamics-rust"
  "experiential-coding-wisdom-tree-rust"
  "veil-and-tree-dynamics-rust"
  "d4-high-order-loop-bootstrap-rust"
  "d4-lifted-qldpc-bb12-rust"
  "d4-large-scale-gauge-chiral-rust"
  "d4-glueball-sdp-admissible-chiral-rust"
  "multiplaquette-2t-qlink-causal-set-rust"
  "multimodulus-regge-thimble-nonlinear-scri-rust"
  "crossed-aod-qldpc-z3b-5d-su5-rust"
  "zero-momentum-glueball-sdp-large-vol-overlap-rust"
  "hyperboloidal-excision-ringdown-casimir-ds-rust"
  "renormalized-4d-causal-scattering-unitary-2t-rust"
  "dual-aod-bb288-f3-distance-rs1-z3b-su5-rust"
  "dynamical-excision-backreacting-ringdown-rust"
  "massive-causal-propagator-higher-spin-2t-rust"
  "custodial-so5-rs1-neutral-lzp-rust"
  "twoslice-d4-transfer-positivity-rust"
  "causal-set-covariant-1loop-renormalization-rust"
  "yang-mills-3d-crossover-mass-gap-rust"
  "chiral-d4-gauge-measure-cohomology-rust"
  "four-d-causal-triangulation-phase-diagram-rust"
  "task/free-will-architectures-rust"
  "code/kernel/crate"
)

MODE=""
CRATE_FILTER=""
OUT_DIR="${ROOT_DIR}/out/reproduce"

print_usage() {
  cat <<'EOF'
Vibe Theory reproducibility runner

Usage:
  task/reproduce.sh [--mode=quick|lean|verify|rust|full] [--crate=<name>] [--out-dir=<dir>]
  task/reproduce.sh --help

Modes:
  --mode=quick   Check toolchains, run check:layers, check:private, check:dag,
                 check:paper-dag, check:lean-link, check:verify (--group=base
                 with all mutants), check:lean (--no-build), and
                 check:lean-mutants (--no-oleans). Default mode.
  --mode=lean    Run check:dag, check:lean-link, full Lean 4.35.0 kernel build,
                 #print axioms audit, comparator.json freeze check, exact
                 BigInt certificates, and live Lean compilation mutants.
  --mode=verify  Run check:private, test:private, check:paper-dag, all gated
                 verification suites, in-memory mutant controls, and external
                 oracle cross-checks (check:oracles).
  --mode=rust    Build, unit-test, and run release smoke checks on the curated
                 pure-Rust scientific workspace (base + flagship engines)
                 and registered Rust crates (251 physics crates,
                 task/free-will-architectures-rust, and code/kernel/crate), or
                 one crate via --crate=<name>.
  --mode=full    Run every structural, privacy, DAG, paper-DAG, Lean, mutant,
                 oracle, verification, and Rust check end-to-end with a human
                 summary and JSON report.

Options:
  --crate=<name>   Run a specific crate under code/compute/physics/<name>.
                   Implies --mode=rust when --mode is omitted.
  --out-dir=<dir>  Directory for reproduce-summary.json and Rust smoke artifacts
                   (default: ./out/reproduce).
  -h, --help       Show this help text and exit.

Docker examples:
  docker build -t vibe-reproduce .
  docker run --rm vibe-reproduce --mode=quick
  docker run --rm vibe-reproduce --mode=lean
  docker run --rm vibe-reproduce --mode=verify
  docker run --rm vibe-reproduce --mode=rust --crate=dynamical-qec-gauge-rust
  docker run --rm vibe-reproduce --mode=full
EOF
}

while [ "$#" -gt 0 ]; do
  case "$1" in
    --mode=*)
      MODE="${1#--mode=}"
      ;;
    --mode)
      if [ "$#" -lt 2 ]; then
        echo "error: --mode requires a value (quick|lean|verify|rust|full)" >&2
        exit 2
      fi
      shift
      MODE="$1"
      ;;
    --crate=*)
      CRATE_FILTER="${1#--crate=}"
      ;;
    --crate)
      if [ "$#" -lt 2 ]; then
        echo "error: --crate requires a crate name under code/compute/physics/" >&2
        exit 2
      fi
      shift
      CRATE_FILTER="$1"
      ;;
    --out-dir=*)
      OUT_DIR="${1#--out-dir=}"
      ;;
    --out-dir)
      if [ "$#" -lt 2 ]; then
        echo "error: --out-dir requires a directory path" >&2
        exit 2
      fi
      shift
      OUT_DIR="$1"
      ;;
    -h|--help)
      print_usage
      exit 0
      ;;
    *)
      echo "error: unknown argument '$1'" >&2
      echo "" >&2
      print_usage >&2
      exit 2
      ;;
  esac
  shift
done

if [ -z "${MODE}" ]; then
  if [ -n "${CRATE_FILTER}" ]; then
    MODE="rust"
  else
    MODE="quick"
  fi
fi

case "${MODE}" in
  quick|lean|verify|rust|full)
    ;;
  *)
    echo "error: invalid mode '${MODE}' (expected quick, lean, verify, rust, or full)" >&2
    exit 2
    ;;
esac

RUN_START_EPOCH="$(date +%s)"
RUN_START_ISO="$(date -u +"%Y-%m-%dT%H:%M:%SZ")"

STEP_NAMES=()
STEP_STATUSES=()
STEP_CODES=()
STEP_SECONDS=()
OVERALL_OK=1

NODE_VERSION="missing"
PNPM_VERSION="missing"
RUSTC_VERSION="missing"
CARGO_VERSION="missing"
LEAN_VERSION="missing"
LAKE_VERSION="missing"

json_escape() {
  local raw="$1"
  raw="${raw//\\/\\\\}"
  raw="${raw//\"/\\\"}"
  raw="${raw//$'\n'/\\n}"
  raw="${raw//$'\r'/\\r}"
  raw="${raw//$'\t'/\\t}"
  printf '%s' "${raw}"
}

record_step() {
  local name="$1"
  local status="$2"
  local code="$3"
  local secs="$4"
  STEP_NAMES+=("${name}")
  STEP_STATUSES+=("${status}")
  STEP_CODES+=("${code}")
  STEP_SECONDS+=("${secs}")
  if [ "${status}" != "PASS" ]; then
    OVERALL_OK=0
  fi
}

run_step() {
  local name="$1"
  shift
  echo ""
  echo "================================================================================"
  echo "[STEP] ${name}"
  echo "  cmd: $*"
  echo "================================================================================"
  local t0
  t0="$(date +%s)"
  local rc=0
  set +e
  "$@"
  rc=$?
  set -e
  local t1
  t1="$(date +%s)"
  local elapsed=$((t1 - t0))
  if [ "${rc}" -eq 0 ]; then
    echo "[PASS] ${name} (${elapsed}s)"
    record_step "${name}" "PASS" 0 "${elapsed}"
    return 0
  else
    echo "[FAIL] ${name} (exit=${rc}, ${elapsed}s)" >&2
    record_step "${name}" "FAIL" "${rc}" "${elapsed}"
    return "${rc}"
  fi
}

probe_version() {
  local bin="$1"
  if command -v "${bin}" >/dev/null 2>&1; then
    "${bin}" --version 2>&1 | head -n 1 | tr -d '\r'
  else
    printf 'missing'
  fi
}

check_toolchains() {
  local require_node="$1"
  local require_rust="$2"
  local require_lean="$3"

  echo ""
  echo "================================================================================"
  echo "[STEP] toolchains"
  echo "================================================================================"

  local t0
  t0="$(date +%s)"
  local rc=0

  NODE_VERSION="$(probe_version node)"
  PNPM_VERSION="$(probe_version pnpm)"
  RUSTC_VERSION="$(probe_version rustc)"
  CARGO_VERSION="$(probe_version cargo)"
  if [ "${require_lean}" -eq 1 ]; then
    LEAN_VERSION="$(probe_version lean)"
    LAKE_VERSION="$(probe_version lake)"
  else
    LEAN_VERSION="not_required"
    LAKE_VERSION="not_required"
  fi

  echo "  node:  ${NODE_VERSION}"
  echo "  pnpm:  ${PNPM_VERSION}"
  echo "  rustc: ${RUSTC_VERSION}"
  echo "  cargo: ${CARGO_VERSION}"
  echo "  lean:  ${LEAN_VERSION}"
  echo "  lake:  ${LAKE_VERSION}"

  if [ "${require_node}" -eq 1 ]; then
    if [ "${NODE_VERSION}" = "missing" ] || [ "${PNPM_VERSION}" = "missing" ]; then
      echo "  FAIL: node and pnpm are required for --mode=${MODE}" >&2
      rc=1
    fi
  fi
  if [ "${require_rust}" -eq 1 ]; then
    if [ "${RUSTC_VERSION}" = "missing" ] || [ "${CARGO_VERSION}" = "missing" ]; then
      echo "  FAIL: rustc and cargo are required for --mode=${MODE}" >&2
      rc=1
    fi
  fi
  if [ "${require_lean}" -eq 1 ]; then
    if [ "${LEAN_VERSION}" = "missing" ] || [ "${LAKE_VERSION}" = "missing" ]; then
      echo "  FAIL: lean and lake are required for --mode=${MODE}" >&2
      rc=1
    fi
  fi

  local t1
  t1="$(date +%s)"
  local elapsed=$((t1 - t0))
  if [ "${rc}" -eq 0 ]; then
    echo "[PASS] toolchains (${elapsed}s)"
    record_step "toolchains" "PASS" 0 "${elapsed}"
    return 0
  else
    echo "[FAIL] toolchains (${elapsed}s)" >&2
    record_step "toolchains" "FAIL" "${rc}" "${elapsed}"
    return "${rc}"
  fi
}

run_single_rust_crate() {
  local raw_name="$1"
  local crate_name="${raw_name%/}"
  local crate_dir=""

  if [ "${crate_name}" = "task/free-will-architectures-rust" ] || [ "${crate_name}" = "free-will-architectures-rust" ]; then
    crate_name="free-will-architectures-rust"
    crate_dir="${ROOT_DIR}/task/free-will-architectures-rust"
  elif [ "${crate_name}" = "code/kernel/crate" ] || [ "${crate_name}" = "vibe-kernel" ]; then
    crate_name="vibe-kernel"
    crate_dir="${ROOT_DIR}/code/kernel/crate"
  else
    crate_name="${crate_name#code/compute/physics/}"
    crate_dir="${ROOT_DIR}/code/compute/physics/${crate_name}"
  fi

  local manifest="${crate_dir}/Cargo.toml"

  if [ ! -f "${manifest}" ]; then
    echo "error: Rust crate not found at ${crate_dir}" >&2
    echo "available physics crates:" >&2
    ls -1 "${ROOT_DIR}/code/compute/physics" >&2
    return 1
  fi

  local pkg_name
  pkg_name="$(awk -F'"' '/^name[[:space:]]*=[[:space:]]*"/ { print $2; exit }' "${manifest}")"
  if [ -z "${pkg_name}" ]; then
    pkg_name="${crate_name}"
  fi

  if [ "${crate_dir}" = "${ROOT_DIR}/code/kernel/crate" ]; then
    echo "  -> cargo test --lib (${crate_name})"
    cargo test --lib --manifest-path "${manifest}"
    echo "  -> cargo build --release (${crate_name})"
    cargo build --release --manifest-path "${manifest}"
    echo "  -> verified kernel cdylib crate (${crate_name})"
    return 0
  fi

  echo "  -> cargo test --release (${crate_name})"
  cargo test --release --manifest-path "${manifest}"

  echo "  -> cargo build --release (${crate_name})"
  cargo build --release --manifest-path "${manifest}"

  local bin_path="${ROOT_DIR}/target/release/${pkg_name}"
  if [ ! -x "${bin_path}" ]; then
    bin_path="${crate_dir}/target/release/${pkg_name}"
  fi
  if [ ! -x "${bin_path}" ]; then
    echo "error: expected release binary missing at ${ROOT_DIR}/target/release/${pkg_name} or ${crate_dir}/target/release/${pkg_name}" >&2
    return 1
  fi

  local main_rs="${crate_dir}/src/main.rs"
  local lib_rs="${crate_dir}/src/lib.rs"
  local has_mode=0
  local has_smoke=0
  local src_file
  for src_file in "${main_rs}" "${lib_rs}"; do
    if [ -f "${src_file}" ]; then
      if grep -qE -- '--mode|RunArgs::parse' "${src_file}"; then
        has_mode=1
      elif grep -q -- '--smoke' "${src_file}"; then
        has_smoke=1
      fi
    fi
  done

  if [ "${has_mode}" -eq 1 ]; then
    local rust_out_dir="${OUT_DIR}/rust"
    mkdir -p "${rust_out_dir}"
    local out_json="${rust_out_dir}/${crate_name}-smoke.json"
    echo "  -> ${pkg_name} --mode smoke --out ${out_json}"
    "${bin_path}" --mode smoke --out "${out_json}"
    if [ ! -s "${out_json}" ]; then
      echo "error: smoke output JSON is missing or empty at ${out_json}" >&2
      return 1
    fi
    if command -v python3 >/dev/null 2>&1; then
      python3 -m json.tool "${out_json}" >/dev/null
    fi
    echo "  -> verified smoke JSON (${out_json})"
  elif [ "${has_smoke}" -eq 1 ]; then
    local rust_out_dir="${OUT_DIR}/rust"
    mkdir -p "${rust_out_dir}"
    local out_json="${rust_out_dir}/${crate_name}-smoke.json"
    echo "  -> ${pkg_name} --smoke --out ${out_json}"
    "${bin_path}" --smoke --out "${out_json}"
    if [ ! -s "${out_json}" ]; then
      echo "error: smoke output JSON is missing or empty at ${out_json}" >&2
      return 1
    fi
    if command -v python3 >/dev/null 2>&1; then
      python3 -m json.tool "${out_json}" >/dev/null
    fi
    echo "  -> verified smoke JSON (${out_json})"
  else
    echo "  -> crate compiled and passed unit tests (no --mode/--smoke CLI flag)"
  fi
}

run_rust_stage() {
  local crates=()
  if [ -n "${CRATE_FILTER}" ]; then
    crates=("${CRATE_FILTER}")
  else
    crates=("${DEFAULT_RUST_CRATES[@]}")
  fi

  local crate
  for crate in "${crates[@]}"; do
    run_step "rust:${crate}" run_single_rust_crate "${crate}" || return 1
  done
}

write_and_print_summary() {
  local run_end_epoch
  run_end_epoch="$(date +%s)"
  local total_seconds=$((run_end_epoch - RUN_START_EPOCH))
  local overall_str="PASS"
  local overall_bool="true"
  if [ "${OVERALL_OK}" -ne 1 ]; then
    overall_str="FAIL"
    overall_bool="false"
  fi

  echo ""
  echo "================================================================================"
  echo "Vibe Theory Reproducibility Summary (mode=${MODE}, status=${overall_str}, elapsed=${total_seconds}s)"
  echo "================================================================================"
  local count="${#STEP_NAMES[@]}"
  local i=0
  while [ "${i}" -lt "${count}" ]; do
    printf "  [%-4s] %-42s exit=%-3s %4ss\n" \
      "${STEP_STATUSES[$i]}" \
      "${STEP_NAMES[$i]}" \
      "${STEP_CODES[$i]}" \
      "${STEP_SECONDS[$i]}"
    i=$((i + 1))
  done

  local nl=$'\n'
  local json="{${nl}"
  json="${json}  \"mode\": \"$(json_escape "${MODE}")\",${nl}"
  json="${json}  \"status\": \"${overall_str}\",${nl}"
  json="${json}  \"ok\": ${overall_bool},${nl}"
  json="${json}  \"startedAtUtc\": \"${RUN_START_ISO}\",${nl}"
  json="${json}  \"elapsedSeconds\": ${total_seconds},${nl}"
  json="${json}  \"toolchains\": {${nl}"
  json="${json}    \"node\": \"$(json_escape "${NODE_VERSION}")\",${nl}"
  json="${json}    \"pnpm\": \"$(json_escape "${PNPM_VERSION}")\",${nl}"
  json="${json}    \"rustc\": \"$(json_escape "${RUSTC_VERSION}")\",${nl}"
  json="${json}    \"cargo\": \"$(json_escape "${CARGO_VERSION}")\",${nl}"
  json="${json}    \"lean\": \"$(json_escape "${LEAN_VERSION}")\",${nl}"
  json="${json}    \"lake\": \"$(json_escape "${LAKE_VERSION}")\"${nl}"
  json="${json}  },${nl}"
  json="${json}  \"steps\": [${nl}"

  i=0
  while [ "${i}" -lt "${count}" ]; do
    local comma=","
    if [ $((i + 1)) -eq "${count}" ]; then
      comma=""
    fi
    json="${json}    {\"name\": \"$(json_escape "${STEP_NAMES[$i]}")\", \"status\": \"${STEP_STATUSES[$i]}\", \"exitCode\": ${STEP_CODES[$i]}, \"elapsedSeconds\": ${STEP_SECONDS[$i]}}${comma}${nl}"
    i=$((i + 1))
  done

  json="${json}  ]${nl}"
  json="${json}}${nl}"

  if mkdir -p "${OUT_DIR}" 2>/dev/null; then
    printf '%s' "${json}" > "${OUT_DIR}/reproduce-summary.json"
    echo ""
    echo "Summary JSON written to: ${OUT_DIR}/reproduce-summary.json"
  fi

  echo ""
  echo "REPRODUCE_SUMMARY_JSON_BEGIN"
  printf '%s' "${json}"
  echo "REPRODUCE_SUMMARY_JSON_END"
}

run_mode() {
  case "${MODE}" in
    quick)
      check_toolchains 1 0 0 || return 1
      run_step "check:layers" pnpm run check:layers || return 1
      run_step "check:private" pnpm run check:private || return 1
      run_step "check:dag" pnpm run check:dag || return 1
      run_step "check:paper-dag" pnpm run check:paper-dag || return 1
      run_step "check:lean-link" pnpm run check:lean-link || return 1
      run_step "check:verify:base" pnpm run check:verify -- --group=base || return 1
      run_step "check:lean:static" pnpm run check:lean -- --no-build || return 1
      run_step "check:lean-mutants:no-oleans" pnpm run check:lean-mutants -- --no-oleans || return 1
      ;;
    lean)
      check_toolchains 1 0 1 || return 1
      run_step "check:dag" pnpm run check:dag || return 1
      run_step "check:lean-link" pnpm run check:lean-link || return 1
      run_step "check:lean" pnpm run check:lean || return 1
      run_step "check:lean-mutants" pnpm run check:lean-mutants || return 1
      ;;
    verify)
      check_toolchains 1 0 0 || return 1
      run_step "check:private" pnpm run check:private || return 1
      run_step "test:private" pnpm run test:private || return 1
      run_step "check:paper-dag" pnpm run check:paper-dag || return 1
      run_step "check:verify" pnpm run check:verify || return 1
      run_step "check:oracles" pnpm run check:oracles || return 1
      ;;
    rust)
      check_toolchains 0 1 0 || return 1
      run_rust_stage || return 1
      ;;
    full)
      check_toolchains 1 1 1 || return 1
      run_step "check:layers" pnpm run check:layers || return 1
      run_step "check:model-table" pnpm run check:model-table || return 1
      run_step "check:private" pnpm run check:private || return 1
      run_step "test:private" pnpm run test:private || return 1
      run_step "check:dag" pnpm run check:dag || return 1
      run_step "check:paper-dag" pnpm run check:paper-dag || return 1
      run_step "check:lean-link" pnpm run check:lean-link || return 1
      run_step "test:universe" npx tsx --no-warnings=ExperimentalWarning test/universe.ts || return 1
      run_step "check:lean" pnpm run check:lean || return 1
      run_step "check:lean-mutants" pnpm run check:lean-mutants || return 1
      run_step "check:verify" pnpm run check:verify || return 1
      run_step "check:oracles" pnpm run check:oracles || return 1
      run_rust_stage || return 1
      ;;
  esac
}

FINAL_RC=0
set +e
run_mode
FINAL_RC=$?
set -e

if [ "${FINAL_RC}" -ne 0 ]; then
  OVERALL_OK=0
fi

write_and_print_summary

if [ "${OVERALL_OK}" -ne 1 ]; then
  exit 1
fi
exit 0
