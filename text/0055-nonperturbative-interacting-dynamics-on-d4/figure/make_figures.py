#!/usr/bin/env python3
"""Generate publication-grade vector PDF figures for Preprint 0055.

All plotted values are taken verbatim from the verified deterministic labs
and Lean 4.35.0 formalizations in this repository.
"""

from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.ticker as mticker

OUT_DIR = Path(__file__).resolve().parent

# Restrained Tailwind palette matching text/package.tex
TW_VIOLET = "#6D28D9"
TW_BLUE = "#1D4ED8"
TW_EMERALD = "#047857"
TW_PINK = "#BE185D"
TW_ZINC_INK = "#27272A"
TW_ZINC = "#52525B"
TW_ZINC_RULE = "#D4D4D8"

plt.rcParams.update({
    "font.family": "serif",
    "font.serif": ["Computer Modern Roman", "DejaVu Serif", "Times New Roman"],
    "mathtext.fontset": "cm",
    "font.size": 8.0,
    "axes.titlesize": 8.5,
    "axes.titleweight": "bold",
    "axes.labelsize": 8.0,
    "xtick.labelsize": 7.2,
    "ytick.labelsize": 7.2,
    "legend.fontsize": 6.6,
    "axes.edgecolor": TW_ZINC_INK,
    "axes.linewidth": 0.7,
    "axes.labelcolor": TW_ZINC_INK,
    "xtick.color": TW_ZINC_INK,
    "ytick.color": TW_ZINC_INK,
    "text.color": TW_ZINC_INK,
    "pdf.fonttype": 42,
    "ps.fonttype": 42,
    "figure.facecolor": "white",
    "axes.facecolor": "white",
})


def style_ax(ax, grid_axis="y"):
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.grid(True, axis=grid_axis, color=TW_ZINC_RULE, linewidth=0.5, linestyle="--", alpha=0.8)
    ax.set_axisbelow(True)


def make_fig1():
    """Fig 1: SU(2) & SU(3) D4 local-plaquette m_eff_loc(0) lower bounds & Landau-fixed overlap admissibility scan."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.5, 2.75), gridspec_kw={"width_ratios": [1.0, 1.06]})

    # Panel A: Certified SU(2) & SU(3) m_eff_loc(0) lower bounds vs beta + live SU(2) MC
    betas = np.array([0.5, 1.0, 1.5, 2.0, 3.0, 4.0, 5.0, 6.0])
    meff_su2 = np.array([0.1659, 0.0407, 0.0167, 0.0088, 0.0036, 0.0019, 0.0012, 0.0008])
    meff_su3 = np.array([1.35e-5, 3.49e-8, 2.49e-8, 1.89e-8, 1.22e-8, 8.57e-9, 3.39e-7, 5.18e-7])
    betas_mc = np.array([1.0, 1.5, 2.0, 3.0, 4.0, 5.0, 6.0])
    mc_meff_su2 = np.array([5.920, 5.795, 5.641, 3.920, 3.928, 3.590, 4.716])

    ax1.semilogy(betas_mc, mc_meff_su2, ":^", color=TW_EMERALD, linewidth=1.3, markersize=4.0,
                 label=r"Live MC SU(2) $m_{\mathrm{eff,loc}}(0)$")
    ax1.semilogy(betas, meff_su2, "-o", color=TW_BLUE, linewidth=1.4, markersize=4.0,
                 label=r"Cert. SU(2) SDP lower bound")
    ax1.semilogy(betas, meff_su3, "--s", color=TW_VIOLET, linewidth=1.3, markersize=3.6,
                 label=r"Cert. SU(3) SDP lower bound")

    ax1.set_xlim(0.25, 6.25)
    ax1.set_ylim(2e-9, 35.0)
    ax1.set_xlabel(r"Coupling $\beta$")
    ax1.set_ylabel(r"Local effective mass $m_{\mathrm{eff,loc}}(0)$")
    ax1.set_title(r"A. $D_4$ Local Contraction Bounds", loc="left", pad=6)
    style_ax(ax1, grid_axis="both")
    ax1.legend(loc="center right", bbox_to_anchor=(0.99, 0.36), frameon=True,
               facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.96)

    # Panel B: Fine N=16 Landau-fixed admissibility scan (gap & D4/Z4 RMS ratio)
    eps = np.array([0.05, 0.10, 0.20, 0.40, 0.60, 0.80, 1.00, 1.20, 1.50, 1.80, 1.99])
    gap_d4 = np.array([0.991, 0.987, 0.970, 0.926, 0.885, 0.828, 0.758, 0.720, 0.597, 0.499, 0.308])
    ratio_rms = np.array([0.54, 0.34, 0.56, 0.35, 1.08, 1.77, 0.05, 0.30, 0.24, 0.52, 3.29])

    ax2.axvspan(1.80, 2.08, color=TW_PINK, alpha=0.09, zorder=0)
    ax2.axvline(1.80, color=TW_PINK, linestyle="--", linewidth=0.9)
    ax2.axhline(0.50, color=TW_ZINC, linestyle=":", linewidth=0.8)

    l1 = ax2.plot(eps, gap_d4, "-o", color=TW_EMERALD, linewidth=1.4, markersize=3.6,
                  label=r"$D_4$ gap $\min|\lambda(H_W)|$")
    ax2.set_xlim(0.0, 2.08)
    ax2.set_ylim(0.0, 1.32)
    ax2.set_yticks([0.0, 0.2, 0.4, 0.6, 0.8, 1.0])
    ax2.set_xlabel(r"Plaquette wall $\varepsilon_{\mathrm{adm}}$")
    ax2.set_ylabel(r"Kernel gap $\min|\lambda(H_W)|$", color=TW_EMERALD)
    ax2.tick_params(axis="y", labelcolor=TW_EMERALD)
    ax2.set_title(r"B. Landau-Fixed $D_4$ Admissibility", loc="left", pad=6)
    style_ax(ax2, grid_axis="y")

    ax2b = ax2.twinx()
    ax2b.spines["top"].set_visible(False)
    l2 = ax2b.plot(eps, ratio_rms, "--s", color=TW_PINK, linewidth=1.2, markersize=3.4,
                   label=r"$D_4/\mathbb{Z}^4$ $16_L$ phase RMS")
    ax2b.set_ylabel(r"$D_4 / \mathbb{Z}^4$ phase RMS ratio", color=TW_PINK)
    ax2b.tick_params(axis="y", labelcolor=TW_PINK)
    ax2b.set_ylim(0.0, 4.4)
    ax2b.axhline(1.0, color=TW_PINK, linestyle=":", linewidth=0.7, alpha=0.6)

    ax2.text(1.75, 0.16, r"$\varepsilon_{\mathrm{adm}}^* = 1.80$", ha="right", va="bottom",
             fontsize=6.5, color=TW_PINK, fontweight="bold")
    lines = l1 + l2
    labels = [l.get_label() for l in lines]
    ax2.legend(lines, labels, loc="upper left", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.96)

    fig.tight_layout(pad=0.7, w_pad=1.4)
    fig.savefig(OUT_DIR / "fig1-gauge-bootstrap-chiral.pdf", bbox_inches="tight")
    plt.close(fig)


def make_fig2():
    """Fig 2: 3D 2T confining string potential & 2D/4D interacting causal-set scattering."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.5, 2.75), gridspec_kw={"width_ratios": [1.0, 1.05]})

    # Panel A: V(R_L1) on 3x2x2 double cube
    r_l1 = np.array([1, 2, 3, 4])
    v_ge0 = np.array([0.4466, 0.7481, 0.7748, 0.7915])
    v_ge1 = np.array([0.9786, 1.9192, 2.2775, 2.5967])
    v_ge2 = np.array([1.6452, 3.2808, 4.2566, 5.2254])
    v_ge4 = np.array([3.0800, 6.1585, 8.5435, 10.9704])

    ax1.plot(r_l1, v_ge4, "-o", color=TW_VIOLET, linewidth=1.4, markersize=4.0, label=r"$g_E^2 = 4.0$ ($\sigma_E = 2.73$)")
    ax1.plot(r_l1, v_ge2, "-s", color=TW_BLUE, linewidth=1.3, markersize=3.8, label=r"$g_E^2 = 2.0$ ($\sigma_E = 1.31$)")
    ax1.plot(r_l1, v_ge1, "-^", color=TW_EMERALD, linewidth=1.3, markersize=3.8, label=r"$g_E^2 = 1.0$ ($\sigma_E = 0.65$)")
    ax1.plot(r_l1, v_ge0, "--d", color=TW_PINK, linewidth=1.2, markersize=3.8, label=r"$g_E^2 = 0.0$ (deconfined)")

    ax1.set_xticks(r_l1)
    ax1.set_xlim(0.8, 4.2)
    ax1.set_ylim(0.0, 11.8)
    ax1.set_xlabel(r"Manhattan separation $R_{L_1}$")
    ax1.set_ylabel(r"Static potential $V(R_{L_1})$")
    ax1.set_title(r"A. $3\times 2\times 2$ $2T$ String Potential", loc="left", pad=6)
    style_ax(ax1, grid_axis="y")
    ax1.legend(loc="upper left", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.95)

    # Panel B: 2D and 4D causal-set scattering mean +/- Bessel RMS vs N
    n_vals = np.array([128, 256, 512, 1024])
    s2_mean = np.array([0.435785, 0.432404, 0.428415, 0.412012])
    s2_rms = np.array([0.024545, 0.009249, 0.014095, 0.008984])
    s4_mean = np.array([0.416462, 0.507889, 0.633742, 0.609592])
    s4_rms = np.array([0.083585, 0.048345, 0.096019, 0.119717])

    ax2.errorbar(n_vals * 0.96, s2_mean, yerr=s2_rms, fmt="-o", color=TW_EMERALD, linewidth=1.4,
                 markersize=4.0, capsize=3, label="2D Poisson (RMS slope $-0.35$)")
    ax2.errorbar(n_vals * 1.04, s4_mean, yerr=s4_rms, fmt="-s", color=TW_BLUE, linewidth=1.4,
                 markersize=4.0, capsize=3, label="4D Poisson (RMS plateau $+0.06$)")
    ax2.set_xscale("log", base=2)
    ax2.set_xticks(n_vals)
    ax2.get_xaxis().set_major_formatter(matplotlib.ticker.ScalarFormatter())
    ax2.set_ylim(0.25, 0.80)
    ax2.set_xlabel(r"Sprinkling cardinality $N$")
    ax2.set_ylabel(r"Total cross-section $\sigma_{\mathrm{tot}}$")
    ax2.set_title("B. Interacting Causal-Set Scattering", loc="left", pad=6)
    style_ax(ax2, grid_axis="both")
    ax2.legend(loc="lower right", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.95)

    fig.tight_layout(pad=0.7, w_pad=1.3)
    fig.savefig(OUT_DIR / "fig2-qlink-causal-scattering.pdf", bbox_inches="tight")
    plt.close(fig)


def make_fig4():
    """Fig 4: Physical crossed-AOD code Pareto frontier & Z_3^B split-10 flavor-unification plane."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.5, 2.75), gridspec_kw={"width_ratios": [1.02, 1.0]})

    # Panel A: Physical AOD clock (Hz) vs high-noise stress logical error rate p_1
    codes = [
        (5.83, 4.38e-4, r"$2T\times\mathbb{Z}_8\ \mathbb{F}_2$" + "\n(d=16, 68 b.)", TW_EMERALD, "o", (9, -22)),
        (5.60, 1.79e-3, r"$2T\times\mathbb{Z}_8\ \mathbb{F}_3$" + "\n(68 b.)", TW_VIOLET, "s", (9, -6)),
        (14.52, 2.96e-3, "IBM BB12\n(d=12, 24 b.)", TW_BLUE, "^", (8, -22)),
        (47.15, 5.15e-3, "4D twisted\n(d=8, 115 b.)", TW_PINK, "D", (-54, 8)),
    ]
    for clk, p1, lbl, col, mk, ofs in codes:
        ax1.scatter([clk], [p1], color=col, marker=mk, s=46, zorder=4)
        ax1.annotate(lbl, (clk, p1), xytext=ofs, textcoords="offset points",
                     fontsize=6.3, color=col, fontweight="bold")

    # Pareto curve connecting non-dominated points: 2T_F2 -> BB12 -> 4D twisted
    ax1.plot([5.83, 14.52, 47.15], [4.38e-4, 2.96e-3, 5.15e-3], "--", color=TW_ZINC, linewidth=0.9, zorder=2)
    ax1.set_xscale("log")
    ax1.set_yscale("log")
    ax1.set_xlim(4.0, 70.0)
    ax1.set_ylim(1.8e-4, 1.6e-2)
    ax1.set_xticks([5, 10, 20, 50])
    ax1.xaxis.set_major_formatter(matplotlib.ticker.ScalarFormatter())
    ax1.xaxis.set_minor_formatter(matplotlib.ticker.NullFormatter())
    ax1.set_xlabel(r"Physical crossed-AOD clock $f_{\mathrm{phys}}$ (Hz)")
    ax1.set_ylabel(r"Logical error $p_1$ / cycle")
    ax1.set_title("A. Crossed-AOD Hardware Frontier", loc="left", pad=6)
    style_ax(ax1, grid_axis="both")

    # Panel B: Flavor tiers (GJ RMS and Held-7 CV) vs k_d
    kd = np.array([9, 10, 11, 12])
    gj_rms = np.array([0.4752, 0.4752, 0.1981, 0.2039])
    cv_held = np.array([0.5887, 2.0537, 0.5903, 1.1562])

    ax2.plot(kd, gj_rms, "-o", color=TW_BLUE, linewidth=1.4, markersize=4.5, label="Georgi\u2013Jarlskog RMS (dex)")
    ax2.plot(kd, cv_held, "--s", color=TW_VIOLET, linewidth=1.3, markersize=4.2, label="Held-out 7-obs CV (dex)")
    ax2.axvspan(10.65, 11.35, color=TW_EMERALD, alpha=0.12, zorder=0)
    ax2.annotate(r"$\mathbb{Z}_3^B$-safe" + "\n" + r"$p_{\mathrm{CV}}=0.019$",
                 xy=(11, 0.1981), xytext=(9.25, 0.16),
                 arrowprops=dict(arrowstyle="->", color=TW_EMERALD, lw=0.9),
                 fontsize=6.3, color=TW_EMERALD, fontweight="bold")
    ax2.set_xticks(kd)
    ax2.set_xticklabels([r"$k_d=9$" + "\n(unsplit)", r"$k_d=10$" + "\n(unif. $e$)", r"$k_d=11$" + "\n(safe)", r"$k_d=12$" + "\n(full)"])
    ax2.set_ylim(0.0, 2.65)
    ax2.set_ylabel("RMS error (dex)")
    ax2.set_title(r"B. Bulk-Split $\mathbf{10}$ Flavor Window", loc="left", pad=6)
    style_ax(ax2, grid_axis="y")
    ax2.legend(loc="upper right", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.96)

    fig.tight_layout(pad=0.7, w_pad=1.3)
    fig.savefig(OUT_DIR / "fig4-aod-codes-and-su5.pdf", bbox_inches="tight")
    plt.close(fig)


def make_fig3():
    """Fig 3: Multi-sheet Regge thimble phase cure (left) and nonlinear hyperboloidal scri+ Bondi convergence (right)."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.45, 2.58))

    # Panel A: Real-axis vs multi-sheet thimble average phase |<e^{i phi}>| across Lambda
    lam = np.array([5.0, 10.0, 15.0, 20.0, 30.0])
    real_d2 = np.array([0.4606, 0.3969, 0.3865, 0.3618, 0.2704])
    thim_d2 = np.array([0.9842, 0.8251, 0.8588, 0.8752, 0.8924])
    real_d3 = np.array([0.2192, 0.2245, 0.2106, 0.1939, 0.1500])
    thim_d3 = np.array([0.9840, 0.8249, 0.8587, 0.8750, 0.8919])

    ax1.plot(lam, thim_d2, "-o", color=TW_EMERALD, linewidth=1.5, markersize=4.5, label=r"Thimble $d=2$")
    ax1.plot(lam, thim_d3, "--^", color=TW_BLUE, linewidth=1.3, markersize=4.2, label=r"Thimble $d=3$")
    ax1.plot(lam, real_d2, "-s", color=TW_VIOLET, linewidth=1.2, markersize=3.8, alpha=0.85, label=r"Real axis $d=2$")
    ax1.plot(lam, real_d3, ":d", color=TW_PINK, linewidth=1.3, markersize=4.0, label=r"Real axis $d=3$")
    ax1.set_xlim(3.0, 32.0)
    ax1.set_ylim(0.0, 1.08)
    ax1.set_xticks(lam)
    ax1.set_xlabel(r"Cosmological constant $\Lambda$")
    ax1.set_ylabel(r"Average phase $|\langle e^{i\phi}\rangle|$")
    ax1.set_title("A. Multi-Sheet Thimble Sign Cure", loc="left", pad=6)
    style_ax(ax1, grid_axis="y")
    ax1.legend(loc="center right", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.96, fontsize=6.4)

    # Panel B: Nonlinear hyperboloidal scri+ Bondi mass-loss convergence vs N_r
    nr_sub = np.array([101.0, 201.0, 401.0])
    err_sub = np.array([1.94e-4, 5.58e-6, 1.40e-7])
    nr_sup = np.array([201.0, 301.0])
    err_sup = np.array([3.89e-5, 2.00e-6])
    nr_ref = np.array([101.0, 401.0])
    ref_4 = 1.94e-4 * (nr_ref / 101.0) ** (-4.0)

    ax2.loglog(nr_sub, err_sub, "-o", color=TW_BLUE, linewidth=1.5, markersize=4.8, label=r"Subcritical (order $5.31$)")
    ax2.loglog(nr_sup, err_sup, "-s", color=TW_PINK, linewidth=1.5, markersize=4.8, label=r"Supercritical AH ($19.4\times$)")
    ax2.loglog(nr_ref, ref_4, ":", color=TW_ZINC, linewidth=1.1, label=r"$O(N_r^{-4})$ reference")
    ax2.annotate(r"Future AH" + "\n" + r"$r_{\mathrm{AH}}=0.157$",
                 xy=(301.0, 2.00e-6), xytext=(285.0, 2.6e-5),
                 arrowprops=dict(arrowstyle="->", color=TW_PINK, lw=0.9),
                 fontsize=6.4, color=TW_PINK, fontweight="bold")
    ax2.set_xticks([100, 200, 300, 400])
    ax2.get_xaxis().set_major_formatter(mticker.ScalarFormatter())
    ax2.xaxis.set_minor_formatter(mticker.NullFormatter())
    ax2.set_xlim(90, 440)
    ax2.set_ylim(8e-8, 5e-4)
    ax2.set_xlabel(r"Hyperboloidal grid points $N_r$")
    ax2.set_ylabel("Bondi balance relative error")
    ax2.set_title(r"B. Hyperboloidal $\mathcal{I}^+$ Convergence", loc="left", pad=6)
    style_ax(ax2, grid_axis="both")
    ax2.legend(loc="lower left", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.96, fontsize=6.4)

    fig.tight_layout(pad=0.7, w_pad=1.3)
    fig.savefig(OUT_DIR / "fig3-regge-thimble-scri.pdf", bbox_inches="tight")
    plt.close(fig)


if __name__ == "__main__":
    make_fig1()
    make_fig2()
    make_fig3()
    make_fig4()
    print("Generated fig1, fig2, fig3, fig4 in", OUT_DIR)
