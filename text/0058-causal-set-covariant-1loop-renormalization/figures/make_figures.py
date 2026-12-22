#!/usr/bin/env python3
"""Generate three publication-grade vector figures for Preprint 0058 directly from data/results-full.json."""

import json
import math
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.ticker import NullLocator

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
DATA_PATH = os.path.join(
    REPO_ROOT,
    "code",
    "compute",
    "physics",
    "causal-set-covariant-1loop-renormalization-rust",
    "data",
    "results-full.json",
)


def load_data():
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def style_axis(ax):
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.grid(True, alpha=0.7)
    ax.set_axisbelow(True)


def make_fig1(data):
    """Fig 1: Continuum IR convergence (T = 3..96) & PV2 regulator decoupling (O(1/M1^2))."""
    ir = data["continuum_audit"]["ir_convergence"]
    dec = data["continuum_audit"]["regulator_decoupling"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.2, 3.35))
    fig.subplots_adjust(left=0.075, right=0.985, top=0.87, bottom=0.17, wspace=0.28)

    # Panel A: IR convergence with diamond height T
    ts = np.array([r["diamond_height"] for r in ir["rows"]])
    rest_err = np.array([r["cut_err_to_infinite"] for r in ir["rows"]])
    boost_err = np.array([r["boosted_err_to_infinite"] for r in ir["rows"]])
    sub_im = np.array([abs(r["sub_im"]) for r in ir["rows"]])

    ax1.loglog(ts, rest_err, marker="o", ms=5.0, lw=1.6, color=BLUE,
               label=r"Rest frame ($\eta = 0$), $|B_T - B_\infty|$")
    ax1.loglog(ts, boost_err, marker="s", ms=4.5, lw=1.5, ls="--", color=VIOLET,
               label=r"Boosted ($\eta = 0.5$), $|B_T - B_\infty|$")
    ax1.loglog(ts, sub_im, marker="^", ms=4.6, lw=1.4, ls=":", color=EMERALD,
               label=r"Sub-threshold $|\mathrm{Im}\,B_T(s=2)|$")

    # Reference O(1/T) guide anchored at T=24
    ref_t = np.array([12.0, 96.0])
    ref_y = rest_err[3] * (24.0 / ref_t) * 0.65
    ax1.loglog(ref_t, ref_y, lw=1.0, ls="-.", color=ZINC_MID, label=r"Reference slope $T^{-1}$")

    ax1.set_xlabel(r"Alexandrov diamond height $T$ ($m = 1$)")
    ax1.set_ylabel("Absolute error to infinite volume")
    ax1.set_title("(a) Continuum IR convergence of causal bubble")
    ax1.set_xticks(ts)
    ax1.set_xticklabels([f"{int(t)}" for t in ts])
    ax1.xaxis.set_minor_locator(NullLocator())
    ax1.set_ylim(5e-5, 3e-2)
    style_axis(ax1)
    ax1.legend(loc="lower left", frameon=True, facecolor="white", edgecolor=ZINC_RULE)

    # Panel B: PV2 regulator decoupling O(1/M1^2)
    m1s = np.array([r["pv_m1"] for r in dec["rows"]])
    re_diff = np.array([r["re_diff_to_ps"] for r in dec["rows"]])
    ref_m = np.array([2.0, 16.0])
    ref_dec = re_diff[0] * (2.0 / ref_m) ** 2 * 1.15

    ax2.loglog(m1s, re_diff, marker="o", ms=5.5, lw=1.7, color=VIOLET,
               label=r"$|\mathrm{Re}\,B_{\mathrm{ren}}^{\mathrm{PV2}} - \mathrm{Re}\,B_{\mathrm{PS}}|$")
    ax2.loglog(ref_m, ref_dec, lw=1.1, ls="--", color=ZINC_MID,
               label=r"Reference slope $M_1^{-2}$")

    for idx, (m1_val, rd) in enumerate(zip(m1s, re_diff)):
        dx = 6 if idx == 0 else (-20 if idx == len(m1s) - 1 else 0)
        dy = -16 if idx == 0 else (-14 if idx < len(m1s) - 1 else 13)
        ax2.annotate(
            f"{rd:.2e}",
            xy=(m1_val, rd),
            xytext=(dx, dy),
            textcoords="offset points",
            ha="center",
            fontsize=7.0,
            color=ZINC_INK,
        )

    ax2.text(
        0.05,
        0.09,
        r"$|\mathrm{Im}\,B^{\mathrm{PV2}} - \mathrm{Im}\,B_{\mathrm{PS}}| = 0$ (exact for $s < (m + M_1)^2$)",
        transform=ax2.transAxes,
        fontsize=7.3,
        color=EMERALD,
        bbox=dict(boxstyle="round,pad=0.32", facecolor="#ECFDF5", edgecolor=EMERALD, lw=0.6),
    )

    ax2.set_xlabel(r"Pauli-Villars mass scale $M_1$ ($M_2 = 1.4 M_1$, $s = 6.5$)")
    ax2.set_ylabel("Real-part residual to Peskin-Schroeder")
    ax2.set_title(r"(b) $O(1/M_1^2)$ regulator decoupling")
    ax2.set_xticks(m1s)
    ax2.set_xticklabels([f"{int(v)}" for v in m1s])
    ax2.xaxis.set_minor_locator(NullLocator())
    ax2.set_ylim(5e-5, 3e-2)
    style_axis(ax2)
    ax2.legend(loc="upper right", frameon=True, facecolor="white", edgecolor=ZINC_RULE)

    out_path = os.path.join(SCRIPT_DIR, "fig1.pdf")
    fig.savefig(out_path)
    plt.close(fig)
    print(f"Wrote {out_path}")


def make_fig2(data):
    """Fig 2: Lightcone-posterior PV2 convergence vs ablations & unregulated UV explosion."""
    r1 = data["regime1_scaling"]
    r2 = data["regime2_scaling"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.2, 3.45))
    fig.subplots_adjust(left=0.075, right=0.985, top=0.87, bottom=0.17, wspace=0.28)

    # Panel A: Error vs N across estimators (Regime 1 + Regime 2)
    n1 = np.array([r["n_events"] for r in r1["rows"]])
    fact_pv2 = np.array([r["fact_pv2_max_err"] for r in r1["rows"]])
    bayes1 = np.array([r["bayes1_pv2_max_err"] for r in r1["rows"]])
    plug = np.array([r["plug_pv2_max_err"] for r in r1["rows"]])
    fact_pv1 = np.array([r["fact_pv1_max_err"] for r in r1["rows"]])

    n2 = np.array([r["n_events"] for r in r2["rows"]])
    r2_err = np.array([r["fact_pv2_max_err"] for r in r2["rows"]])

    ax1.loglog(n1, fact_pv1, marker="^", ms=4.5, lw=1.4, ls=":", color=PINK,
               label=r"Single-PV ($\mathrm{PV1}$, $\alpha=1/2$)")
    ax1.loglog(n1, bayes1, marker="s", ms=4.4, lw=1.4, ls="--", color=ZINC_MID,
               label=r"Volume prior ($\mathrm{PV2}$, $\alpha=1$)")
    ax1.loglog(n1, plug, marker="d", ms=4.3, lw=1.3, ls="-.", color=BLUE,
               label=r"Naive plug-in ($\mathrm{PV2}$)")
    ax1.loglog(n1, fact_pv2, marker="o", ms=5.3, lw=1.9, color=EMERALD,
               label=rf"Fact-PV2 ($\alpha=1/2$, $mT=4.2$, $\alpha_N={r1['convergence_exponent_alpha']:.2f}$)")
    ax1.loglog(n2, r2_err, marker="P", ms=5.2, lw=1.6, color=VIOLET,
               label=rf"Fact-PV2 ($\alpha=1/2$, $mT=7.5$, $\alpha_N={r2['convergence_exponent_alpha']:.2f}$)")

    ax1.set_xlabel(r"Sprinkled causal-set size $N$")
    ax1.set_ylabel(r"Max complex error $\max_s |B_{\mathrm{CS}} - B_{\mathrm{dia}}|$")
    ax1.set_title(r"(a) Lightcone posterior ($\alpha = 1/2$) vs. ablations")
    ax1.set_xticks([512, 1024, 2048, 4096, 8192, 16384, 32768])
    ax1.set_xticklabels(["512", "1k", "2k", "4k", "8k", "16k", "32k"])
    ax1.xaxis.set_minor_locator(NullLocator())
    ax1.set_ylim(8e-7, 7e-3)
    style_axis(ax1)
    ax1.legend(loc="lower left", frameon=True, facecolor="white", edgecolor=ZINC_RULE, fontsize=6.5)

    # Panel B: Unregulated UV divergence vs PV2 flat stability
    unreg_re = np.array([abs(r["unreg_s32_re_ren_mean"]) for r in r1["rows"]])
    unreg_b0 = np.array([abs(r["unreg_b0_mean"]) for r in r1["rows"]])
    pv2_re_err = np.array([
        abs(r["fact_pv2_re_ren"][2] - r1["exact_diamond_pv2_re_ren"][2])
        for r in r1["rows"]
    ])
    pv2_b0_err = np.array([
        abs(r["fact_b0_mean"] - r1["exact_diamond_pv2_b0"])
        for r in r1["rows"]
    ])

    ax2.loglog(n1, unreg_re, marker="o", ms=5.0, lw=1.7, color=PINK,
               label=rf"Unregulated $|\mathrm{{Re}}\,B_{{\mathrm{{ren}}}}(3.2)| \sim N^{{+{r1['unregulated_divergence_exponent']:.2f}}}$")
    ax2.loglog(n1, unreg_b0, marker="s", ms=4.5, lw=1.5, ls="--", color=VIOLET,
               label=r"Unregulated $|B_0|$ (negative control)")
    ax2.loglog(n1, pv2_re_err, marker="o", ms=5.0, lw=1.7, color=EMERALD,
               label=r"Fact-PV2 $|\Delta \mathrm{Re}\,B_{\mathrm{ren}}(3.2)|$")
    ax2.loglog(n1, pv2_b0_err, marker="^", ms=4.5, lw=1.4, ls=":", color=BLUE,
               label=r"Fact-PV2 $|\Delta B_0|$ (zero-coord)")

    ax2.set_xlabel(r"Sprinkled causal-set size $N$ ($mT = 4.2$)")
    ax2.set_ylabel("Magnitude / absolute residual")
    ax2.set_title("(b) Unregulated lightcone UV explosion vs. PV2")
    ax2.set_xticks([512, 1024, 2048, 4096, 8192, 16384])
    ax2.set_xticklabels(["512", "1k", "2k", "4k", "8k", "16k"])
    ax2.xaxis.set_minor_locator(NullLocator())
    ax2.set_ylim(1e-6, 0.5)
    style_axis(ax2)
    ax2.legend(loc="center left", frameon=True, facecolor="white", edgecolor=ZINC_RULE, fontsize=6.7)

    out_path = os.path.join(SCRIPT_DIR, "fig2.pdf")
    fig.savefig(out_path)
    plt.close(fig)
    print(f"Wrote {out_path}")


def make_fig3(data):
    """Fig 3: SO+(3,1) active boost covariance vs fixed-clock & elastic unitarity / SJ anatomy."""
    ba = data["boost_audit"]
    ua = data["unitarity_audit"]
    sj = data["sj_diagnostic"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.2, 3.45))
    fig.subplots_adjust(left=0.075, right=0.985, top=0.87, bottom=0.18, wspace=0.28)

    # Panel A: Active SO+(3,1) boost invariance vs fixed-clock negative control
    pos_boosts = [r for r in ba["active_boosts"] if r["rapidity"] > 0.0]
    etas = np.array([r["rapidity"] for r in pos_boosts])
    cov_err = np.array([r["covariant_err"] for r in pos_boosts])
    clk_err = np.array([r["fixed_clock_neg_ctrl_err"] for r in pos_boosts])
    fd_etas = np.array([r["rapidity"] for r in ba["fixed_diamond_boosted_momentum"]])
    fd_err = np.array([r["abs_err"] for r in ba["fixed_diamond_boosted_momentum"]])

    ax1.semilogy(etas, clk_err, marker="s", ms=5.2, lw=1.7, ls="--", color=PINK,
                 label=r"Fixed-clock cutoff ($\Delta t \geq 1$, neg. control)")
    ax1.semilogy(fd_etas, fd_err, marker="^", ms=4.8, lw=1.4, ls=":", color=BLUE,
                 label=r"Boosted $p(\eta)$ vs. continuum diamond")
    ax1.semilogy(etas, cov_err, marker="o", ms=5.5, lw=1.8, color=EMERALD,
                 label=r"Active $SO^+(3,1)$ rebuild (exact $0$ edge/count diff)")

    sep_ratio = float(np.max(clk_err) / np.max(cov_err))
    sep_exp = int(math.floor(math.log10(sep_ratio)))
    sep_mant = sep_ratio / (10.0 ** sep_exp)
    ax1.annotate(
        rf"${sep_mant:.1f} \times 10^{{{sep_exp}}}\times$ separation",
        xy=(1.5, cov_err[-1]),
        xytext=(0.76, 1.5e-12),
        fontsize=7.4,
        color=ZINC_INK,
        arrowprops=dict(arrowstyle="->", color=ZINC_MID, lw=0.8),
    )

    ax1.set_xlabel(r"Boost rapidity $\eta$ ($N = 8{,}192$, $\gamma = \cosh\eta \leq 2.35$)")
    ax1.set_ylabel("Boost discrepancy / absolute error")
    ax1.set_title(r"(a) Active $SO^+(3,1)$ boost covariance")
    ax1.set_xlim(-0.05, 1.60)
    ax1.set_ylim(3e-17, 5e-4)
    style_axis(ax1)
    ax1.legend(loc="center left", bbox_to_anchor=(0.01, 0.68), frameon=True,
               facecolor="white", edgecolor=ZINC_RULE, fontsize=6.5)

    # Panel B: Elastic unitarity & SJ / Johnston diagnostic summary (clean log bar comparison)
    labels = [
        "Optical &\n$|S|^2 - 1$\n(exact)",
        "Wrong-sign\n$-i\\varepsilon$\n($|S|^2 - 1$)",
        "$K_s^{\\mathrm{MV}}$\nRMS",
        "$K_s^{\\mathrm{J}}$\nRMS\n(link hole)",
        "$A_1^{\\mathrm{MV-SJ}}$ vs.\n$A_1^{\\mathrm{Cont-SJ}}$",
    ]
    max_opt_unit = max(
        max(r["optical_err_inf"], r["unitarity_err_inf"]) for r in ua["rows"]
    )
    max_wrong_unit = max(r["wrong_sign_unitarity_err"] for r in ua["rows"])
    vals = [
        max(max_opt_unit, 4.44e-16),
        max_wrong_unit,
        sj["ks_mv_pv1_rms"],
        sj["ks_johnston_pv1_rms"],
        sj["a1_mv_vs_cont_sj_rms"],
    ]
    colors = [EMERALD, PINK, BLUE, VIOLET, ZINC_MID]
    x = np.arange(len(labels))
    bars = ax2.bar(x, vals, width=0.58, color=colors, edgecolor=ZINC_INK, linewidth=0.6, alpha=0.9)
    ax2.set_yscale("log")
    ax2.set_ylim(1e-17, 3.0)
    ax2.set_xticks(x)
    ax2.set_xticklabels(labels, fontsize=6.8)
    ax2.set_ylabel("Residual / RMS magnitude")
    ax2.set_title("(b) Unitarity controls & SJ/Johnston diagnostics")
    style_axis(ax2)

    for bar, val in zip(bars, vals):
        ax2.text(
            bar.get_x() + bar.get_width() / 2.0,
            val * 1.9,
            f"{val:.1e}",
            ha="center",
            va="bottom",
            fontsize=6.7,
            color=ZINC_INK,
        )

    out_path = os.path.join(SCRIPT_DIR, "fig3.pdf")
    fig.savefig(out_path)
    plt.close(fig)
    print(f"Wrote {out_path}")


def main():
    data = load_data()
    make_fig1(data)
    make_fig2(data)
    make_fig3(data)


if __name__ == "__main__":
    main()
