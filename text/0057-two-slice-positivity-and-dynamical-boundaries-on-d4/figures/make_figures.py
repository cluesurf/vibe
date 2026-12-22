#!/usr/bin/env python3
"""Generate the four publication-grade vector figures for Preprint 0057 directly from live results-full.json files."""

import json
import math
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Ellipse
from matplotlib.ticker import NullLocator, ScalarFormatter

# Strict Tailwind palette (zinc, violet, blue, emerald, pink)
ZINC_INK = "#27272A"
ZINC_MID = "#52525B"
ZINC_RULE = "#D4D4D8"
VIOLET = "#6D28D9"
BLUE = "#1D4ED8"
EMERALD = "#047857"
PINK = "#BE185D"

plt.rcParams.update({
    "font.family": "serif",
    "font.serif": ["DejaVu Serif", "Computer Modern Roman", "Times New Roman"],
    "mathtext.fontset": "cm",
    "font.size": 8.5,
    "axes.titlesize": 9.2,
    "axes.titleweight": "bold",
    "axes.labelsize": 8.5,
    "xtick.labelsize": 7.8,
    "ytick.labelsize": 7.8,
    "legend.fontsize": 7.2,
    "axes.edgecolor": ZINC_MID,
    "axes.linewidth": 0.75,
    "xtick.color": ZINC_INK,
    "ytick.color": ZINC_INK,
    "text.color": ZINC_INK,
    "axes.labelcolor": ZINC_INK,
    "grid.color": ZINC_RULE,
    "grid.linewidth": 0.55,
    "grid.linestyle": "--",
    "figure.facecolor": "white",
    "axes.facecolor": "white",
    "savefig.facecolor": "white",
    "pdf.fonttype": 42,
    "ps.fonttype": 42,
})

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "..", ".."))


def load_json(rel_path):
    with open(os.path.join(REPO_ROOT, rel_path), "r", encoding="utf-8") as f:
        return json.load(f)


def style_axis(ax):
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.grid(True, alpha=0.7)
    ax.set_axisbelow(True)


def make_fig1():
    """Fig 1: Two-slice D4 transfer spectrum (K4 T_shift negative vs T_2 PSD) & paired even-lag SDP vs live MC."""
    d = load_json("code/compute/physics/twoslice-d4-transfer-positivity-rust/results-full.json")
    k4_block = d["part_1_transfer_spectral_audit"]["k4_periodic_z2"]
    k4_rows = k4_block["rows"]
    pyr_rows = d["part_1_transfer_spectral_audit"]["embedded_pyramid_z2"]["rows"]
    sdp_rows = d["part_2_paired_even_lag_sdp_and_mc"]["rows"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.2, 3.35))
    fig.subplots_adjust(left=0.075, right=0.985, top=0.88, bottom=0.17, wspace=0.28)

    # Panel A
    pos_k4 = [r for r in k4_rows if r["beta"] > 0]
    pos_pyr = [r for r in pyr_rows if r["beta"] > 0]
    betas = [r["beta"] for r in pos_k4]
    k4_neg = [abs(r["t_shift_min_eig"]) for r in pos_k4]
    pyr_neg = [abs(r["t_inv_min_eig"]) for r in pos_pyr]
    k4_k0 = [r["even_sector_min_eig"] for r in pos_k4]

    ax1.semilogy(betas, k4_neg, marker="o", ms=5.0, lw=1.6, color=PINK,
                 label=r"$|\lambda_{\min}(T_{\mathrm{shift}})|$ on $K_4/Q_3$ ($k_1=\pi$, neg.)")
    ax1.semilogy(betas, pyr_neg, marker="s", ms=4.5, lw=1.5, ls="--", color=VIOLET,
                 label=r"$|\lambda_{\min}(T_{\mathrm{inv}})|$ on $5$-site pyramid ($P=-1$, neg.)")
    ax1.semilogy(betas, k4_k0, marker="^", ms=4.8, lw=1.5, ls=":", color=EMERALD,
                 label=r"$\lambda_{\min}(T_{\mathrm{shift}}|_{k=0})$ on $K_4/Q_3$ (pos.)")

    # Dynamically extract exact witness at beta = atanh(1/2) = 0.549306
    wit = k4_block["exact_witness_pos_t"]
    beta_wit = wit["beta_approx"]
    # Log-linear interpolation along K4 negative branch at beta_wit between 0.5 and 1.0
    b0, b1 = betas[1], betas[2]
    y0, y1 = math.log10(k4_neg[1]), math.log10(k4_neg[2])
    y_wit = 10.0 ** (y0 + (y1 - y0) * (beta_wit - b0) / (b1 - b0))
    # Scaled quadratic form for v = e_3 - e_4 equals (rayleigh_num / 16) = -4,147,200
    vkv_int = wit["rayleigh_num"] // 16
    ax1.scatter([beta_wit], [y_wit], marker="D", s=34, color=PINK, edgecolor="white", lw=0.6, zorder=6)
    ax1.annotate(
        rf"Exact $t=\frac{{1}}{{2}}$ ($\beta\approx {beta_wit:.2f}$): $v^T K v = {vkv_int/1e6:.2f}\times 10^6 < 0$",
        xy=(beta_wit, y_wit),
        xytext=(1.08, 3.0e-4),
        fontsize=6.9,
        color=PINK,
        arrowprops=dict(arrowstyle="->", color=PINK, lw=0.9, shrinkA=2, shrinkB=4),
    )
    ax1.set_xlabel(r"Gauge coupling $\beta > 0$")
    ax1.set_ylabel(r"Eigenvalue magnitude $|\lambda|$")
    ax1.set_title("(a) Single-step indefiniteness vs. positive sectors")
    ax1.set_xlim(0.05, 4.25)
    ax1.set_ylim(1e-45, 5e-2)
    style_axis(ax1)
    ax1.legend(loc="lower left", frameon=True, facecolor="white", edgecolor=ZINC_RULE, framealpha=0.96)

    # Panel B
    b_vals = [r["beta"] for r in sdp_rows]
    x = np.arange(len(b_vals))

    su2_mc = [r["su2_mc"]["raw_0pp"]["r2_0pp"] for r in sdp_rows]
    su2_se = [r["su2_mc"]["raw_0pp"]["r2_0pp_se"] for r in sdp_rows]
    su3_mc = [r["su3_mc"]["raw_0pp"]["r2_0pp"] for r in sdp_rows]
    su3_se = [r["su3_mc"]["raw_0pp"]["r2_0pp_se"] for r in sdp_rows]
    su2_ub = [r["su2_r2_upper"] for r in sdp_rows]
    su3_ub = [r["su3_r2_upper"] for r in sdp_rows]

    ax2.axhline(1.0, color=ZINC_MID, lw=0.9, ls="--", label=r"Unit ceiling $r_2 = 1$")
    ax2.plot(x, su2_ub, marker="D", ms=5.2, lw=1.6, color=VIOLET,
             label=r"Certified $\mathrm{SU}(2)$ SDP $r_2^{\mathrm{ub}} < 1$")
    ax2.plot(x, su3_ub, marker="v", ms=4.8, lw=1.2, ls=":", color=BLUE,
             label=r"Certified $\mathrm{SU}(3)$ SDP $r_2^{\mathrm{ub}} < 1$")
    ax2.errorbar(x - 0.12, su2_mc, yerr=su2_se, fmt="o", ms=5.0, lw=1.3, capsize=3,
                 color=EMERALD, label=r"Live $[8,4,4,4]$ $\mathrm{SU}(2)$ MC $r_2$")
    ax2.errorbar(x + 0.12, su3_mc, yerr=su3_se, fmt="s", ms=4.8, lw=1.3, capsize=3,
                 color=PINK, label=r"Live $[8,4,4,4]$ $\mathrm{SU}(3)$ MC $r_2$")

    ax2.fill_between([-0.38, 2.38], -0.12, 1.0, color=EMERALD, alpha=0.05)
    ax2.text(1.0, 0.85, r"Unconditional $T_2 = T^\dagger T \succeq 0$ certified band ($H_{\mathrm{even}}^{(0)}, H_{\mathrm{even}}^{(1)} \succeq 0$)",
             ha="center", va="center", fontsize=6.9, color=ZINC_INK,
             bbox=dict(boxstyle="round,pad=0.3", facecolor="white", edgecolor=ZINC_RULE, lw=0.7))

    ax2.set_xticks(x)
    ax2.set_xticklabels([rf"$\beta = {b:.1f}$" for b in b_vals])
    ax2.set_ylabel(r"Two-step ratio $r_2 = G(2)/G(0)$")
    ax2.set_title("(b) Paired even-lag SDP bounds and live MC")
    ax2.set_xlim(-0.38, 2.38)
    ax2.set_ylim(-0.12, 1.15)
    style_axis(ax2)
    ax2.legend(loc="center", bbox_to_anchor=(0.50, 0.45), frameon=True,
               facecolor="white", edgecolor=ZINC_RULE, framealpha=0.96, ncol=1, fontsize=7.0)

    out_path = os.path.join(SCRIPT_DIR, "fig1.pdf")
    fig.savefig(out_path, bbox_inches="tight", pad_inches=0.06)
    plt.close(fig)
    print("Wrote", out_path)


def make_fig2():
    """Fig 2: Dynamical hyperboloidal scri^+ Price tail p_loc(tau) convergence & Bondi/lapse excised vs unexcised."""
    d = load_json("code/compute/physics/dynamical-excision-backreacting-ringdown-rust/results-full.json")
    p1 = d["part1_dynamical_excision_collapse"]
    p3 = d["part3_paired_negative_controls"]

    n128 = p1["supercritical_n128_rk4"]
    n256 = p1["supercritical_n256_rk4"]
    n512 = p1["supercritical_n512_rk4"]
    unexc = p3["control_b_unexcised_collapse"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.2, 3.35))
    fig.subplots_adjust(left=0.075, right=0.985, top=0.88, bottom=0.17, wspace=0.30)

    # Panel A
    taus = [6.0, 10.0, 14.0, 17.5]
    p128 = [n128["price_tail_local_p_unshifted_tau6"], n128["price_tail_local_p_unshifted_tau10"],
            n128["price_tail_local_p_unshifted_tau14"], n128["price_tail_local_p_unshifted_late"]]
    p256 = [n256["price_tail_local_p_unshifted_tau6"], n256["price_tail_local_p_unshifted_tau10"],
            n256["price_tail_local_p_unshifted_tau14"], n256["price_tail_local_p_unshifted_late"]]
    p512 = [n512["price_tail_local_p_unshifted_tau6"], n512["price_tail_local_p_unshifted_tau10"],
            n512["price_tail_local_p_unshifted_tau14"], n512["price_tail_local_p_unshifted_late"]]

    p512_unsh = n512["price_tail_local_p_unshifted_late"]
    p512_sh = n512["price_tail_local_p_shifted_late"]
    tau_end_m = int(round(n512["tau_end"] / n512["m_ah_final"]))
    tau_late_m = int(round(17.5 / n512["m_ah_final"]))

    ax1.axhline(2.0, color=EMERALD, lw=1.3, ls="--", label=r"Asymptotic $\mathcal{I}^+$ Price law $p = 2$")
    ax1.plot(taus, p128, marker="s", ms=4.8, lw=1.4, ls=":", color=ZINC_MID, label=r"$N = 128$ (unshifted $p_{\mathrm{loc}}$)")
    ax1.plot(taus, p256, marker="^", ms=4.8, lw=1.5, ls="--", color=BLUE, label=r"$N = 256$ (unshifted $p_{\mathrm{loc}}$)")
    ax1.plot(taus, p512, marker="o", ms=5.2, lw=1.8, color=VIOLET, label=r"$N = 512$ (unshifted $p_{\mathrm{loc}}$)")
    ax1.scatter([17.5], [p512_sh], marker="*", s=85, zorder=6,
                color=PINK, label=rf"$N = 512$ shifted $(\tau - \tau_{{\mathrm{{AH}}}})$: ${p512_sh:.3f}$")

    ax1.annotate(
        rf"QNM $\to$ tail transition" "\n"
        rf"$p_{{\mathrm{{loc}}}}(17.5) = {p512_unsh:.3f}$" "\n"
        rf"shifted $= {p512_sh:.3f}$ ($\sim {tau_late_m}\,M_{{\mathrm{{AH}}}}$)",
        xy=(17.5, p512_unsh),
        xytext=(10.2, 5.1),
        fontsize=7.1,
        color=ZINC_INK,
        bbox=dict(boxstyle="round,pad=0.3", facecolor="white", edgecolor=ZINC_RULE, lw=0.7),
        arrowprops=dict(arrowstyle="->", color=VIOLET, lw=0.9, shrinkA=2, shrinkB=5),
    )

    ax1.set_xlabel(rf"Hyperboloidal time $\tau$ (code units, $\tau_{{\mathrm{{end}}}} \approx {tau_end_m}\,M_{{\mathrm{{AH}}}}$)")
    ax1.set_ylabel(r"Local tail index $p_{\mathrm{loc}}(\tau)$")
    ax1.set_title(r"(a) Three-resolution $\mathcal{I}^+$ Price-tail convergence")
    ax1.set_xlim(5.3, 18.4)
    ax1.set_ylim(1.4, 12.6)
    style_axis(ax1)
    ax1.legend(loc="upper right", frameon=True, facecolor="white", edgecolor=ZINC_RULE, framealpha=0.96)

    # Panel B: narrower bars with explicit inter-bar gap & outward label offsets to eliminate any collision
    labels = ["Excised\n$N=128$", "Excised\n$N=256$", "Excised\n$N=512$", "Unexcised\nCtrl B ($256$)"]
    x = np.arange(len(labels))
    w = 0.28
    sep = 0.175
    bondi_errs = [
        n128["bondi_balance_rel_err"],
        n256["bondi_balance_rel_err"],
        n512["bondi_balance_rel_err"],
        unexc["bondi_balance_rel_err"],
    ]
    min_lapses = [
        n128["min_lapse_post_excision"],
        n256["min_lapse_post_excision"],
        n512["min_lapse_post_excision"],
        unexc["min_lapse_post_excision"],
    ]

    b1 = ax2.bar(x - sep, bondi_errs, width=w, color=[BLUE, BLUE, BLUE, PINK],
                 edgecolor=ZINC_INK, lw=0.6, label="Bondi balance rel. error")
    b2 = ax2.bar(x + sep, min_lapses, width=w, color=[EMERALD, EMERALD, EMERALD, VIOLET],
                 edgecolor=ZINC_INK, lw=0.6, hatch="///", alpha=0.85, label=r"Minimum lapse $\min(\tilde{\alpha})$")
    ax2.set_yscale("log")
    ax2.set_xlim(-0.56, 3.60)
    ax2.set_ylim(1e-5, 22.0)
    ax2.set_xticks(x)
    ax2.set_xticklabels(labels)
    ax2.set_ylabel("Dimensionless magnitude (log scale)")
    ax2.set_title("(b) Excised convergence vs. unexcised collapse")
    style_axis(ax2)

    for idx, (rect, val) in enumerate(zip(b1, bondi_errs)):
        if val < 1e-2:
            exp = int(math.floor(math.log10(val)))
            mant = val / (10.0 ** exp)
            lbl = rf"${mant:.1f}\!\times\!10^{{{exp}}}$"
            dx = -0.05  # shift slightly left away from tall right neighbor
        else:
            lbl = f"{val*100:.1f}%"
            dx = 0.0
        ax2.text(rect.get_x() + rect.get_width()/2 + dx, val * 1.32, lbl,
                 ha="center", va="bottom", fontsize=6.4, color=ZINC_INK,
                 bbox=dict(boxstyle="square,pad=0.05", facecolor="white", edgecolor="none", alpha=0.82))

    for idx, (rect, val) in enumerate(zip(b2, min_lapses)):
        if val > 1e-2:
            lbl = f"{val:.3f}"
            dx = 0.0
        else:
            exp = int(math.floor(math.log10(val)))
            mant = val / (10.0 ** exp)
            lbl = rf"${mant:.1f}\!\times\!10^{{{exp}}}$"
            dx = 0.06  # shift slightly right away from tall pink neighbor
        ax2.text(rect.get_x() + rect.get_width()/2 + dx, val * 1.32, lbl,
                 ha="center", va="bottom", fontsize=6.4, color=ZINC_INK,
                 bbox=dict(boxstyle="square,pad=0.05", facecolor="white", edgecolor="none", alpha=0.82))

    ax2.legend(loc="upper center", ncol=2, frameon=True, facecolor="white",
               edgecolor=ZINC_RULE, framealpha=0.96, fontsize=6.9)

    out_path = os.path.join(SCRIPT_DIR, "fig2.pdf")
    fig.savefig(out_path, bbox_inches="tight", pad_inches=0.06)
    plt.close(fig)
    print("Wrote", out_path)


def make_fig3():
    """Fig 3: Massive causal-set K_m vs K_0 vs 1-/2-sided collar ablation & j<=3/2 N-ality screening."""
    d = load_json("code/compute/physics/massive-causal-propagator-higher-spin-2t-rust/results-full.json")
    p1 = d["part1_massive_causal_propagator"]
    dens = p1["density_comparison"]
    cas = d["part2_higher_spin_2t_links"]["casimir_scaling_rows"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.2, 3.35))
    fig.subplots_adjust(left=0.08, right=0.985, top=0.88, bottom=0.17, wspace=0.30)

    # Panel A
    ns = [r["n_events"] for r in dens]
    km_abs = [abs(r["km_mean_b_ren_re"]) for r in dens]
    k0_abs = [abs(r["k0_mean_b_ren_re"]) for r in dens]
    c1_abs = [abs(r["cont_tl_mean_b_ren_re"]) for r in dens]
    c2_abs = [abs(r["cont_full_mean_b_ren_re"]) for r in dens]
    c2_sem = [r["cont_full_sem_b_ren_re"] for r in dens]

    km_pct = p1["km_b_ren_drift_fraction"] * 100.0
    km_slp = p1["km_b_ren_power_slope"]
    k0_pct = p1["k0_b_ren_drift_fraction"] * 100.0
    k0_slp = p1["k0_b_ren_power_slope"]
    c1_pct = p1["cont_tl_b_ren_drift_fraction"] * 100.0
    c1_slp = p1["cont_tl_b_ren_power_slope"]
    supp = p1["cont_full_vs_tl_nmax_suppression_ratio"]

    ax1.loglog(ns, c1_abs, marker="s", ms=5.0, lw=1.6, color=PINK,
               label=rf"One-sided $\sigma<0$ chop ($+{c1_pct:.0f}\%$, $N^{{{c1_slp:.2f}}}$)")
    ax1.loglog(ns, km_abs, marker="o", ms=5.0, lw=1.7, color=VIOLET,
               label=rf"Massive Johnston $K_m$ ($+{km_pct:.0f}\%$, $N^{{{km_slp:.2f}}}$)")
    ax1.loglog(ns, k0_abs, marker="^", ms=4.5, lw=1.3, ls="--", color=BLUE,
               label=rf"Massless Hasse $K_0$ ($+{k0_pct:.0f}\%$, $N^{{{k0_slp:.2f}}}$)")

    # Asymmetric exact upper SEM; for zero-crossing lower bars (mean < SEM), render explicit downward arrow above floor
    y_min_plot = 2.0e-5
    y_arrow_floor = 3.6e-5
    upper_errs = list(c2_sem)
    lower_errs = []
    zero_cross_pts = []
    for x_val, y_val, sem_val in zip(ns, c2_abs, c2_sem):
        if y_val - sem_val <= y_arrow_floor:
            lower_errs.append(0.0)
            zero_cross_pts.append((x_val, y_val))
        else:
            lower_errs.append(sem_val)

    # Plot points + exact upper error bars (and exact lower bars where positive)
    ax1.errorbar(ns, c2_abs, yerr=[lower_errs, upper_errs],
                 fmt="D", ms=4.8, lw=1.3, capsize=3, color=EMERALD, zorder=5,
                 label=rf"Two-sided $+i\varepsilon^2$ collar ($|2\mathrm{{s}}|/|1\mathrm{{s}}|={supp:.4f}$)")

    # Draw explicit downward zero-crossing arrows cleanly above the bottom spine
    for x_val, y_val in zero_cross_pts:
        y_tip = max(y_arrow_floor, y_val * 0.36)
        ax1.annotate(
            "",
            xy=(x_val, y_tip),
            xytext=(x_val, y_val),
            arrowprops=dict(arrowstyle="-|>", color=EMERALD, lw=1.2, mutation_scale=8),
            zorder=4,
        )

    ax1.set_xticks(ns)
    ax1.xaxis.set_major_formatter(ScalarFormatter())
    ax1.xaxis.set_minor_locator(NullLocator())
    ax1.set_xlabel(r"Causal-diamond cardinality $N$")
    ax1.set_ylabel(r"$|\Re B_{\mathrm{ren}}(N)|$")
    ax1.set_title(r"(a) Massive $K_m$ scaling and lightcone-collar ablation")
    ax1.set_xlim(108, 1240)
    ax1.set_ylim(y_min_plot, 0.45)
    style_axis(ax1)
    ax1.legend(loc="upper left", frameon=True, facecolor="white", edgecolor=ZINC_RULE, framealpha=0.96, fontsize=6.6)

    # Panel B
    ge2 = [r["g_e_sq"] for r in cas]
    r1_j32 = [r["ratio_32_r1"] for r in cas]
    s12_j32 = [r["step_1_to_2_ratio_32"] for r in cas]
    s23_j32 = [r["step_2_to_3_ratio_32"] for r in cas]
    r1_j1 = [r["ratio_1_r1"] for r in cas]
    s23_j1 = [r["step_2_to_3_ratio_1"] for r in cas]

    ax2.axhline(5.0, color=VIOLET, lw=0.8, ls=":")
    ax2.axhline(13.0/3.0, color=BLUE, lw=0.8, ls=":")
    ax2.axhline(3.0, color=EMERALD, lw=0.8, ls=":")
    ax2.axhline(8.0/3.0, color=PINK, lw=0.8, ls=":")

    ax2.plot(ge2, r1_j32, marker="o", ms=5.0, lw=1.6, color=VIOLET,
             label=r"$j=\frac{3}{2}$, $R=1$ ($\to 5$)")
    ax2.plot(ge2, s12_j32, marker="s", ms=4.8, lw=1.6, color=BLUE,
             label=r"$j=\frac{3}{2}$, $1\to 2$ ($\to 13/3$)")
    ax2.plot(ge2, s23_j32, marker="D", ms=4.8, lw=1.6, color=EMERALD,
             label=r"$j=\frac{3}{2}$, $2\to 3$ ($\to 3$)")
    ax2.plot(ge2, r1_j1, marker="^", ms=4.8, lw=1.5, ls="--", color=PINK,
             label=r"$j=1$, $R=1$ ($\to 8/3$)")
    ax2.plot(ge2, s23_j1, marker="v", ms=4.5, lw=1.2, ls="-.", color=ZINC_MID,
             label=r"$j=1$, $2\to 3$ glue-lump")

    ax2.set_xticks(ge2)
    ax2.set_xlabel(r"Electric coupling $g_E^2$ ($g_B = 0.25$)")
    ax2.set_ylabel(r"Step tension ratio $\Delta V_j / \Delta V_{1/2}$")
    ax2.set_title(r"(b) $j \leq 3/2$ Casimir scaling and $N$-ality screening")
    ax2.set_xlim(0.7, 8.4)
    ax2.set_ylim(2.25, 6.20)
    style_axis(ax2)
    ax2.legend(loc="upper center", ncol=2, frameon=True, facecolor="white",
               edgecolor=ZINC_RULE, framealpha=0.96, fontsize=6.7, columnspacing=0.9)

    out_path = os.path.join(SCRIPT_DIR, "fig3.pdf")
    fig.savefig(out_path, bbox_inches="tight", pad_inches=0.06)
    plt.close(fig)
    print("Wrote", out_path)


def make_fig4():
    """Fig 4: Custodial SO(5)xU(1)_X PDG 2024 (S, T) ellipse lowering & 1_N xenon sigma_SI vs LZ 2024."""
    d = load_json("code/compute/physics/custodial-so5-rs1-neutral-lzp-rust/results-full.json")
    p1 = d["part1_custodial_so5_ewpt_1loop_top"]
    lzp = d["part2_flavor_alignment_and_neutral_lzp"]["neutral_lzp_scenarios"]
    ctrls = d["part3_5d_gravity_cutoff_and_controls"]["negative_controls"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.2, 3.35))
    fig.subplots_adjust(left=0.075, right=0.985, top=0.88, bottom=0.17, wspace=0.30)

    # Panel A
    s_obs, sig_s = -0.01, 0.07
    t_obs, sig_t = 0.04, 0.06
    rho = 0.92
    cov = np.array([[sig_s**2, rho * sig_s * sig_t], [rho * sig_s * sig_t, sig_t**2]])
    eigvals, eigvecs = np.linalg.eigh(cov)
    angle = math.degrees(math.atan2(eigvecs[1, 1], eigvecs[0, 1]))
    for chi2, ls, lbl, alpha in [(2.30, "--", "PDG 2024 68% CL", 0.14), (5.99, "-", "PDG 2024 95% CL", 0.07)]:
        w = 2.0 * math.sqrt(chi2 * eigvals[1])
        h = 2.0 * math.sqrt(chi2 * eigvals[0])
        ell = Ellipse((s_obs, t_obs), w, h, angle=angle, facecolor=BLUE, alpha=alpha,
                      edgecolor=BLUE, lw=1.2, ls=ls, label=lbl)
        ax1.add_patch(ell)

    kx1_rows = [r for r in p1["kappa_x_sensitivity_scan"] if abs(r["kappa_x"] - 1.0) < 1e-6]
    xs = [r["s_total_1loop"] for r in kx1_rows]
    ys = [r["delta_t_top_1loop"] for r in kx1_rows]
    chi2_mx105 = kx1_rows[0]["delta_chi2_custodial_1loop"]
    chi2_t0 = ctrls["ctrl2_zero_loop_t0_delta_chi2_at_3p46_tev"]
    chi2_y3 = p1["anchor_3p46_delta_chi2_1loop_y3"]
    m_kk_34 = p1["baseline_m_kk_34_tev"]

    ax1.plot(xs, ys, lw=1.5, color=VIOLET, zorder=4, label=r"$\kappa_X=1,\,Y_*=2$ sweep ($M_X/M_{\mathrm{KK}}$)")
    ax1.scatter(xs, ys, s=36, color=VIOLET, zorder=5)

    ax1.scatter([p1["anchor_3p46_s_tree"]], [0.0], marker="x", s=55, lw=1.8, color=ZINC_INK, zorder=6,
                label=rf"Custodial $T=0$ ($\Delta\chi^2={chi2_t0:.2f}$)")
    ax1.scatter([p1["anchor_3p46_s_total_y3"]], [p1["anchor_3p46_delta_t_1loop_y3"]],
                marker="*", s=95, color=EMERALD, zorder=6,
                label=rf"$\kappa_X=1,\,M_X=2M_{{\mathrm{{KK}}}},\,Y_*=3$ ($\Delta\chi^2={chi2_y3:.2f}$)")

    ax1.annotate(rf"$M_X=1.05M_{{\mathrm{{KK}}}}$" "\n" rf"(FAIL, $\Delta\chi^2={chi2_mx105:.1f}$)",
                 xy=(xs[0], ys[0]), xytext=(0.058, -0.090),
                 fontsize=6.9, color=PINK,
                 arrowprops=dict(arrowstyle="->", color=PINK, lw=0.85, shrinkB=4))
    ax1.annotate(r"$M_X=2.0M_{\mathrm{KK}}$" "\n" r"($Y_*=2$, PASS)",
                 xy=(xs[2], ys[2]), xytext=(0.068, 0.012),
                 fontsize=6.9, color=VIOLET,
                 arrowprops=dict(arrowstyle="->", color=VIOLET, lw=0.85, shrinkB=4))
    ax1.annotate(r"$M_X=2.5M_{\mathrm{KK}}$",
                 xy=(xs[3], ys[3]), xytext=(0.078, 0.080),
                 fontsize=6.9, color=VIOLET,
                 arrowprops=dict(arrowstyle="->", color=VIOLET, lw=0.85, shrinkB=4))

    ax1.set_xlabel(r"$S_{\mathrm{total}} = S_{\mathrm{tree}} + \Delta S_{\mathrm{top}}$")
    ax1.set_ylabel(r"$T_{\mathrm{total}} = \Delta T_{\mathrm{top}}$")
    ax1.set_title(rf"(a) Custodial $(S,T)$ ellipse at $M_{{\mathrm{{KK}}}}={m_kk_34:.2f}\,\mathrm{{TeV}}$")
    ax1.set_xlim(-0.18, 0.168)
    ax1.set_ylim(-0.12, 0.215)
    style_axis(ax1)
    ax1.legend(loc="upper left", frameon=True, facecolor="white", edgecolor=ZINC_RULE, framealpha=0.95, fontsize=6.5)

    # Panel B: standardize all 5 bar labels to \times
    by_id = {r["scenario_id"]: r for r in lzp}
    keep = [
        ("reordered_5bar_d_c0_nu_Lprime",
         rf"$\bar{{5}}_d\;\nu_L'$" "\n" rf"${by_id['reordered_5bar_d_c0_nu_Lprime']['m_kk_scenario_tev']:.2f}$ TeV"),
        ("sterile_1N_su2R_zprime_funnel_at_3p46_tev",
         rf"$1_N$ funnel" "\n" rf"${by_id['sterile_1N_su2R_zprime_funnel_at_3p46_tev']['m_kk_scenario_tev']:.2f}$ TeV"),
        ("sterile_1N_su2R_zprime_funnel_at_l32_nkk3_3p55_tev",
         rf"$1_N$ ($N_{{\mathrm{{KK}}}}=3$)" "\n" rf"${by_id['sterile_1N_su2R_zprime_funnel_at_l32_nkk3_3p55_tev']['m_kk_scenario_tev']:.2f}$ TeV"),
        ("sterile_1N_su2R_zprime_funnel_at_l32_nkk2_6p52_tev",
         rf"$1_N$ ($N_{{\mathrm{{KK}}}}=2$)" "\n" rf"${by_id['sterile_1N_su2R_zprime_funnel_at_l32_nkk2_6p52_tev']['m_kk_scenario_tev']:.2f}$ TeV"),
        ("sterile_1N_su2R_zprime_funnel_at_l32_nkk1_18p43_tev",
         rf"$1_N$ ($N_{{\mathrm{{KK}}}}=1$)" "\n" rf"${by_id['sterile_1N_su2R_zprime_funnel_at_l32_nkk1_18p43_tev']['m_kk_scenario_tev']:.2f}$ TeV"),
    ]
    ratios = [by_id[k]["sigma_si_over_lz_2024"] for k, _ in keep]
    lbls = [l for _, l in keep]
    cols = [PINK if not by_id[k]["passes_lz_2024"] else EMERALD for k, _ in keep]

    x = np.arange(len(keep))
    bars = ax2.bar(x, ratios, width=0.56, color=cols, edgecolor=ZINC_INK, lw=0.65)
    ax2.axhline(1.0, color=ZINC_INK, lw=1.2, ls="--", label=r"LZ 2024 exclusion limit ($1\times$)")
    ax2.set_yscale("log")
    ax2.set_ylim(5e-4, 4e7)
    ax2.set_xticks(x)
    ax2.set_xticklabels(lbls, fontsize=6.9)
    ax2.set_ylabel(r"$\sigma_{\mathrm{SI}} / \sigma_{\mathrm{LZ\,2024}}$ (log scale)")
    ax2.set_title("(b) Direct-detection ratio across neutral LZP scenarios")
    style_axis(ax2)

    for idx, (rect, val) in enumerate(zip(bars, ratios)):
        if val > 100:
            exp = int(math.floor(math.log10(val)))
            mant = val / (10.0 ** exp)
            txt = rf"${mant:.2f}\times 10^{{{exp}}}\times$"
            y_pos = val * 1.45
            va = "bottom"
            col = ZINC_INK
        elif val >= 1:
            txt = rf"${val:.1f}\times$"
            y_pos = val * 1.45
            va = "bottom"
            col = ZINC_INK
        elif idx == 3:
            txt = rf"$\mathbf{{{val:.3f}\times}}$"
            y_pos = val * 0.42
            va = "top"
            col = "white"
        else:
            txt = rf"${val:.3f}\times$"
            y_pos = val * 1.55
            va = "bottom"
            col = ZINC_INK
        ax2.text(rect.get_x() + rect.get_width()/2, y_pos, txt,
                 ha="center", va=va, fontsize=6.8, color=col)

    ax2.legend(loc="upper right", frameon=True, facecolor="white", edgecolor=ZINC_RULE, framealpha=0.96)

    out_path = os.path.join(SCRIPT_DIR, "fig4.pdf")
    fig.savefig(out_path, bbox_inches="tight", pad_inches=0.06)
    plt.close(fig)
    print("Wrote", out_path)


if __name__ == "__main__":
    make_fig1()
    make_fig2()
    make_fig3()
    make_fig4()
    print("ALL 4 FIGURES GENERATED SUCCESSFULLY")
