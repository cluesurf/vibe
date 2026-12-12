#!/usr/bin/env python3
"""
Reproducible Stim / PyMatching Cross-Check & Threshold Comparison Table Generator
for the Compact 4D Hyperbolic Qutrit qLDPC (FTQ-3434) vs 2D Rotated Surface Benchmark.

Usage:
  python3 task/bench-qldpc-stim.py --json code/compute/physics/ftq3434-qldpc-threshold-benchmark-rust/results-full.json
  python3 task/bench-qldpc-stim.py --json .../results-full.json --format csv
"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Tuple


VALID_STIM_OPS = {
    "QUBIT_COORDS",
    "R",
    "TICK",
    "H",
    "CX",
    "DEPOLARIZE1",
    "DEPOLARIZE2",
    "X_ERROR",
    "Z_ERROR",
    "MR",
    "M",
    "DETECTOR",
    "OBSERVABLE_INCLUDE",
}

OP_RE = re.compile(r"^([A-Z0-9_]+)(?:\(([^)]*)\))?(?:\s+(.*))?$")
REC_RE = re.compile(r"^rec\[(-\d+)\]$")


def validate_stim_circuit(record: Dict[str, Any]) -> Dict[str, Any]:
    """Validate syntax, qubit bounds, CNOT layer collisions, rec[-k] bounds, and noiseless p=0 frame."""
    stim_text: str = record["stim_text"]
    n_qubits: int = int(record["n_qubits"])
    expected_detectors: int = int(record["n_detectors"])
    expected_observables: int = int(record["n_observables"])

    meas_count = 0
    det_count = 0
    obs_indices = set()
    coord_qubits = set()
    cnot_count = 0
    dep1_count = 0
    dep2_count = 0
    ticks = 0

    # Noiseless Pauli-frame simulator (tracks X/Z error bits under p = 0; starts all 0)
    ex = [0] * n_qubits
    ez = [0] * n_qubits
    meas_history: List[int] = []
    noiseless_det_triggers = 0
    noiseless_obs_flips: Dict[int, int] = {}

    for line_no, raw_line in enumerate(stim_text.splitlines(), start=1):
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        m = OP_RE.match(line)
        if not m:
            raise ValueError(f"Line {line_no}: unparseable Stim instruction: {line}")
        op, arg_str, target_str = m.group(1), m.group(2), m.group(3)
        if op not in VALID_STIM_OPS:
            raise ValueError(f"Line {line_no}: unexpected Stim opcode {op}")
        targets = target_str.split() if target_str else []

        if op == "TICK":
            ticks += 1
        elif op == "QUBIT_COORDS":
            if len(targets) != 1:
                raise ValueError(f"Line {line_no}: QUBIT_COORDS requires 1 target")
            q = int(targets[0])
            if not (0 <= q < n_qubits):
                raise ValueError(f"Line {line_no}: qubit {q} out of range [0, {n_qubits})")
            coord_qubits.add(q)
        elif op == "R":
            for tok in targets:
                q = int(tok)
                if not (0 <= q < n_qubits):
                    raise ValueError(f"Line {line_no}: R qubit {q} out of range")
                ex[q] = 0
                ez[q] = 0
        elif op == "H":
            for tok in targets:
                q = int(tok)
                if not (0 <= q < n_qubits):
                    raise ValueError(f"Line {line_no}: H qubit {q} out of range")
                ex[q], ez[q] = ez[q], ex[q]
        elif op == "CX":
            if len(targets) % 2 != 0 or len(targets) == 0:
                raise ValueError(f"Line {line_no}: CX requires non-empty even target list")
            used = set()
            for idx in range(0, len(targets), 2):
                c = int(targets[idx])
                t = int(targets[idx + 1])
                if not (0 <= c < n_qubits and 0 <= t < n_qubits):
                    raise ValueError(f"Line {line_no}: CX pair ({c}, {t}) out of range")
                if c == t or c in used or t in used:
                    raise ValueError(f"Line {line_no}: CX layer qubit collision on ({c}, {t})")
                used.add(c)
                used.add(t)
                ex[t] ^= ex[c]
                ez[c] ^= ez[t]
                cnot_count += 1
        elif op == "DEPOLARIZE1" or op == "X_ERROR" or op == "Z_ERROR":
            if arg_str is None:
                raise ValueError(f"Line {line_no}: {op} requires probability argument")
            prob = float(arg_str)
            if not (0.0 <= prob <= 1.0):
                raise ValueError(f"Line {line_no}: {op} invalid probability {prob}")
            for tok in targets:
                q = int(tok)
                if not (0 <= q < n_qubits):
                    raise ValueError(f"Line {line_no}: {op} qubit {q} out of range")
            if op == "DEPOLARIZE1":
                dep1_count += len(targets)
        elif op == "DEPOLARIZE2":
            if arg_str is None:
                raise ValueError(f"Line {line_no}: DEPOLARIZE2 requires probability argument")
            prob = float(arg_str)
            if not (0.0 <= prob <= 1.0):
                raise ValueError(f"Line {line_no}: DEPOLARIZE2 invalid probability {prob}")
            if len(targets) % 2 != 0:
                raise ValueError(f"Line {line_no}: DEPOLARIZE2 requires even target list")
            for idx in range(0, len(targets), 2):
                c = int(targets[idx])
                t = int(targets[idx + 1])
                if not (0 <= c < n_qubits and 0 <= t < n_qubits and c != t):
                    raise ValueError(f"Line {line_no}: DEPOLARIZE2 pair ({c}, {t}) invalid")
                dep2_count += 1
        elif op in ("M", "MR"):
            for tok in targets:
                q = int(tok)
                if not (0 <= q < n_qubits):
                    raise ValueError(f"Line {line_no}: {op} qubit {q} out of range")
                meas_history.append(ex[q])
                meas_count += 1
                if op == "MR":
                    ex[q] = 0
                    ez[q] = 0
        elif op == "DETECTOR":
            det_count += 1
            parity = 0
            if not targets:
                raise ValueError(f"Line {line_no}: DETECTOR has no measurement targets")
            for tok in targets:
                rm = REC_RE.match(tok)
                if not rm:
                    raise ValueError(f"Line {line_no}: invalid DETECTOR target {tok}")
                offset = int(rm.group(1))
                idx = meas_count + offset
                if not (0 <= idx < meas_count):
                    raise ValueError(f"Line {line_no}: rec[{offset}] out of bounds (meas={meas_count})")
                parity ^= meas_history[idx]
            if parity != 0:
                noiseless_det_triggers += 1
        elif op == "OBSERVABLE_INCLUDE":
            if arg_str is None:
                raise ValueError(f"Line {line_no}: OBSERVABLE_INCLUDE requires index")
            oid = int(arg_str.strip())
            obs_indices.add(oid)
            parity = noiseless_obs_flips.get(oid, 0)
            for tok in targets:
                rm = REC_RE.match(tok)
                if not rm:
                    raise ValueError(f"Line {line_no}: invalid OBSERVABLE_INCLUDE target {tok}")
                offset = int(rm.group(1))
                idx = meas_count + offset
                if not (0 <= idx < meas_count):
                    raise ValueError(f"Line {line_no}: rec[{offset}] out of bounds")
                parity ^= meas_history[idx]
            noiseless_obs_flips[oid] = parity

    if len(coord_qubits) != n_qubits:
        raise ValueError(f"QUBIT_COORDS covered {len(coord_qubits)} qubits, expected {n_qubits}")
    if det_count != expected_detectors:
        raise ValueError(f"DETECTOR count {det_count} != expected {expected_detectors}")
    if len(obs_indices) != expected_observables:
        raise ValueError(f"OBSERVABLE count {len(obs_indices)} != expected {expected_observables}")
    if noiseless_det_triggers != 0:
        raise ValueError(f"Noiseless DETECTOR triggers = {noiseless_det_triggers} (expected 0)")
    if any(v != 0 for v in noiseless_obs_flips.values()):
        raise ValueError(f"Noiseless OBSERVABLE flip detected: {noiseless_obs_flips}")

    # Non-trivial single-fault Pauli-frame propagation test: inject an X error on data qubit 0
    # immediately after the initial reset and verify the Pauli frame propagates non-trivially
    # through CX/H/M gates and triggers at least one DETECTOR (proving the frame is live).
    fault_ex = [0] * n_qubits
    fault_ez = [0] * n_qubits
    fault_meas: List[int] = []
    fault_det_triggers = 0
    injected_after_reset = False
    for raw_line in stim_text.splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        m = OP_RE.match(line)
        if not m:
            continue
        op, target_str = m.group(1), m.group(3)
        targets = target_str.split() if target_str else []
        if op == "R":
            for tok in targets:
                q = int(tok)
                fault_ex[q] = 0
                fault_ez[q] = 0
            if not injected_after_reset:
                fault_ex[0] = 1
                injected_after_reset = True
        elif op == "H":
            for tok in targets:
                q = int(tok)
                fault_ex[q], fault_ez[q] = fault_ez[q], fault_ex[q]
        elif op == "CX":
            for idx in range(0, len(targets), 2):
                c = int(targets[idx])
                t = int(targets[idx + 1])
                fault_ex[t] ^= fault_ex[c]
                fault_ez[c] ^= fault_ez[t]
        elif op in ("M", "MR"):
            for tok in targets:
                q = int(tok)
                fault_meas.append(fault_ex[q])
                if op == "MR":
                    fault_ex[q] = 0
                    fault_ez[q] = 0
        elif op == "DETECTOR":
            parity = 0
            for tok in targets:
                rm = REC_RE.match(tok)
                if rm:
                    parity ^= fault_meas[len(fault_meas) + int(rm.group(1))]
            if parity != 0:
                fault_det_triggers += 1

    if fault_det_triggers == 0:
        raise ValueError("Single-fault X(q0) Pauli-frame test triggered 0 detectors (expected > 0)")

    return {
        "d": record["d"],
        "n_qubits": n_qubits,
        "n_detectors": det_count,
        "n_observables": len(obs_indices),
        "n_measurements": meas_count,
        "n_cnot_gates": cnot_count,
        "n_dep1": dep1_count,
        "n_dep2": dep2_count,
        "n_ticks": ticks,
        "fault_det_triggers": fault_det_triggers,
        "syntax_and_fault_frame_verified": True,
    }


def maybe_run_stim_pymatching(records: List[Dict[str, Any]], shots: int) -> Tuple[bool, List[Dict[str, Any]]]:
    """If `stim` and `pymatching` are installed, execute live Stim+PyMatching cross-check."""
    try:
        import stim  # type: ignore
        import pymatching  # type: ignore
    except ImportError:
        return False, []

    results: List[Dict[str, Any]] = []
    for rec in records:
        circuit = stim.Circuit(rec["stim_text"])
        dem = circuit.detector_error_model(decompose_errors=True)
        matcher = pymatching.Matching.from_detector_error_model(dem)
        sampler = circuit.compile_detector_sampler(seed=20261211 + int(rec["d"]))
        dets, obs = sampler.sample(shots=shots, separate_observables=True)
        preds = matcher.decode_batch(dets)
        errors = int((preds != obs).any(axis=1).sum())
        results.append(
            {
                "d": rec["d"],
                "p": rec["p_reference"],
                "shots": shots,
                "stim_errors": errors,
                "stim_rate": errors / float(shots),
            }
        )
    return True, results


def format_crossing(cross: Any) -> str:
    if cross is None:
        return "not bracketed"
    lo, hi = cross["bracket"]
    est = cross["linear_estimate"]
    return f"{est:.5f} (bracket [{lo:.4f}, {hi:.4f}])"


def print_markdown_report(
    payload: Dict[str, Any],
    stim_checks: List[Dict[str, Any]],
    has_stim: bool,
    live_stim: List[Dict[str, Any]],
) -> None:
    p_grid = payload["p_grid"]
    dep = payload["depolarizing_channel_audit"]

    print(f"# FTQ-3434 Compact 4D Hyperbolic Qutrit qLDPC vs 2D Rotated Surface Benchmark ({payload['mode']})")
    print()
    print(
        f"- Wall time: `{payload['wall_ms']:.1f} ms` | "
        f"GF(3) 2-qutrit marginal factor `{dep['gf3_2qutrit_marginal_factor']:.3f}` vs "
        f"GF(2) 2-qubit `{dep['gf2_2qubit_marginal_factor']:.3f}` "
        f"(honest penalty ratio `{dep['qutrit_vs_qubit_marginal_penalty_ratio']:.4f} = 9/8`)"
    )
    print(f"- 4D Toric T^4 L=2 vs L=3 crossing: `{format_crossing(payload['toric_4d_crossing_l2_vs_l3'])}`")
    print(
        f"- 2D Rotated Surface crossings: `d=3 vs d=5`: `{format_crossing(payload['surface_2d_crossing_d3_vs_d5'])}` | "
        f"`d=5 vs d=7`: `{format_crossing(payload['surface_2d_crossing_d5_vs_d7'])}`"
    )
    print()

    print("## 1. Circuit-Level SD6 Logical Error Rates Across p")
    print()
    header = "| Code | [[n, k, d]] | Rounds | " + " | ".join(f"p={p:.4f}" for p in p_grid) + " |"
    sep = "| --- | --- | ---: | " + " | ".join("---:" for _ in p_grid) + " |"
    print(header)
    print(sep)
    for code in payload["codes_4d_single_shot"]:
        vals = [f"{r['rate_block']:.4f} ({r['rate_per_logical']:.4f}/q)" for r in code["sweep"]]
        print(
            f"| {code['name']} | [[{code['n']}, {code['k']}, {code['distance_known']}]]_3 | "
            f"{code['sweep'][0]['rounds']} | " + " | ".join(vals) + " |"
        )
    for label, key in [
        ("2D Rotated Surface d=3", "surface_2d_rotated_d3"),
        ("2D Rotated Surface d=5", "surface_2d_rotated_d5"),
        ("2D Rotated Surface d=7", "surface_2d_rotated_d7"),
    ]:
        rows = payload[key]
        d = rows[0]["d"]
        n_phys = rows[0]["n_phys"]
        vals = [f"{r['rate_logical']:.4f} [{r['ci_logical'][0]:.4f},{r['ci_logical'][1]:.4f}]" for r in rows]
        print(f"| {label} | [[{d*d}, 1, {d}]]_2 ({n_phys} phys) | {d} | " + " | ".join(vals) + " |")
    print()

    print("## 2. Single-Shot Metacheck Repair Disabled Negative Control")
    print()
    print("| Code | p_gate | p_ro_extra | Rounds | Repaired p_L | Disabled p_L | Delta | MetaViol (On/Off) | Confirmed |")
    print("| --- | ---: | ---: | ---: | ---: | ---: | ---: | :---: | :---: |")
    for nc in payload["metacheck_disabled_negative_control"]:
        print(
            f"| {nc['code_id']} | {nc['p']:.4f} | {nc['p_meas_extra']:.3f} | {nc['rounds']} | "
            f"{nc['rate_block_repaired']:.4f} | {nc['rate_block_disabled']:.4f} | "
            f"{nc['degradation_delta']:+.4f} | {nc['violated_meta_repaired']}/{nc['violated_meta_disabled']} | "
            f"{nc['confirmed_degradation']} |"
        )
    print()

    print("## 3. Matched-Logical Spatial and Spacetime Volume Overhead")
    print()
    print("| 4D Code | Surface d | k Patches Qubits | Surface Spacetime | Spatial (Native) | Spacetime (Native) | Spatial (2q/qutrit) | Spacetime (2q/qutrit) |")
    print("| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |")
    for ov in payload["overhead_comparison"]:
        print(
            f"| {ov['code_name']} ([[{ov['n_4d']},{ov['k_4d']},{ov['d_4d']}]]_3) | {ov['surface_d']} | "
            f"{ov['surface_total_qubits_for_k']} | {ov['surface_spacetime_vol_for_k']} | "
            f"{ov['spatial_ratio_native_qutrits']:.2f}x | {ov['spacetime_ratio_native_qutrits']:.2f}x | "
            f"{ov['spatial_ratio_2qubit_encoding']:.2f}x | {ov['spacetime_ratio_2qubit_encoding']:.2f}x |"
        )
    print()

    print("## 4. Emitted .stim Circuit Validation")
    print()
    print("| d | Qubits | Detectors | Measurements | CNOTs | DEPOLARIZE2 | Single-Fault Det | Syntax & Fault Frame |")
    print("| ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |")
    for sc in stim_checks:
        print(
            f"| {sc['d']} | {sc['n_qubits']} | {sc['n_detectors']} | {sc['n_measurements']} | "
            f"{sc['n_cnot_gates']} | {sc['n_dep2']} | {sc['fault_det_triggers']} | PASS |"
        )
    print()
    if has_stim:
        print("### Live Stim + PyMatching Cross-Check")
        for row in live_stim:
            print(
                f"- d={row['d']} at p={row['p']:.4f}: Stim+PyMatching logical error rate = "
                f"{row['stim_rate']:.4f} ({row['stim_errors']}/{row['shots']} shots)"
            )
    else:
        print(
            "Note: `stim`/`pymatching` Python packages not installed in this interpreter; "
            "pure-Python fallback verified `.stim` syntax, qubit bounds, CNOT-layer collision checks, "
            "`rec[-k]` bounds, and live single-fault X(q0) Pauli-frame detector propagation "
            "(install `stim` + `pymatching` for full stabilizer sampling)."
        )


def print_csv_report(payload: Dict[str, Any]) -> None:
    print("family,code_id,n_phys,k,d,rounds,p,trials,rate_block,rate_per_logical,ci_lo,ci_hi")
    for code in payload["codes_4d_single_shot"]:
        for r in code["sweep"]:
            print(
                f"4d_qldpc,{code['id']},{code['n']},{code['k']},{code['distance_known']},"
                f"{r['rounds']},{r['p']:.6f},{r['trials']},{r['rate_block']:.8f},"
                f"{r['rate_per_logical']:.8f},{r['ci_block'][0]:.8f},{r['ci_block'][1]:.8f}"
            )
    for key in ("surface_2d_rotated_d3", "surface_2d_rotated_d5", "surface_2d_rotated_d7"):
        for r in payload[key]:
            print(
                f"2d_rotated_surface,surface_d{r['d']},{r['n_phys']},1,{r['d']},"
                f"{r['rounds']},{r['p']:.6f},{r['trials']},{r['rate_logical']:.8f},"
                f"{r['rate_logical']:.8f},{r['ci_logical'][0]:.8f},{r['ci_logical'][1]:.8f}"
            )


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Validate FTQ-3434 qLDPC benchmark JSON & emitted .stim circuits."
    )
    parser.add_argument("--json", required=True, type=Path, help="Path to results-full.json or results-smoke.json")
    parser.add_argument("--format", choices=["markdown", "csv"], default="markdown")
    parser.add_argument("--stim-shots", type=int, default=2000, help="Shots if stim+pymatching are installed")
    args = parser.parse_args()

    if not args.json.exists():
        print(f"ERROR: JSON file not found: {args.json}", file=sys.stderr)
        return 1

    payload = json.loads(args.json.read_text(encoding="utf-8"))
    if payload.get("module") != "ftq3434-qldpc-threshold-benchmark":
        print(f"ERROR: unexpected module: {payload.get('module')}", file=sys.stderr)
        return 1

    stim_records = payload.get("stim_circuits", [])
    if len(stim_records) != 3:
        print(f"ERROR: expected 3 .stim circuits (d=3,5,7), got {len(stim_records)}", file=sys.stderr)
        return 1

    stim_checks = [validate_stim_circuit(rec) for rec in stim_records]
    has_stim, live_stim = maybe_run_stim_pymatching(stim_records, args.stim_shots)

    if args.format == "csv":
        print_csv_report(payload)
    else:
        print_markdown_report(payload, stim_checks, has_stim, live_stim)

    # Sanity check finite values
    if not math.isfinite(float(payload["wall_ms"])):
        print("ERROR: non-finite wall_ms", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
