#!/usr/bin/env python3
"""Generate publication-grade vector PDF figures for Preprint 0054.

All plotted values are taken verbatim from the verified deterministic labs
and Lean 4.35.0 formalizations in this repository.
"""

from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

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
    """Fig 1: Wick-rotated 1-loop radiative speed splitting & 5D warped IR suppression."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.5, 2.78), gridspec_kw={"width_ratios": [1.08, 1.0]})

    # Panel A: 1-loop radiative speed splitting |Delta c / g^2|
    labels = [
        r"$\mathbb{Z}^4$ Euclidean",
        r"$D_{3,1}$ $R\!=\!1$ ($W(F_4)$)",
        r"$D_{3,1}$ $R\!=\!2$ ball",
        r"$D_{3,1}$ $R\!=\!3$ ball",
        r"$R\!=\!1 \times D_3$ coupled",
        r"$D_3$ fixed clock",
        r"6-ray Weyl",
    ]
    vals = [6.505e-19, 1.301e-18, 7.961e-5, 3.087e-4, 5.647e-4, 8.996e-4, 1.569e-2]
    colors = [TW_EMERALD, TW_EMERALD, TW_BLUE, TW_BLUE, TW_VIOLET, TW_VIOLET, TW_PINK]
    y = np.arange(len(labels))

    ax1.barh(y, vals, height=0.58, color=colors, edgecolor="none", alpha=0.88)
    ax1.set_xscale("log")
    ax1.set_xlim(1e-20, 4e1)
    ax1.set_yticks(y)
    ax1.set_yticklabels(labels)
    ax1.invert_yaxis()
    ax1.set_xlabel(r"$|\Delta c / g^2|$ (Euclidean 1-loop, $N = 12$)")
    ax1.set_title("A. Finite-Degree 1-Loop Floor", loc="left", pad=6)
    style_ax(ax1, grid_axis="x")

    ax1.axvline(1e-16, color=TW_ZINC, linestyle=":", linewidth=0.7)
    ax1.text(2.5e-14, 0.55, "machine zero", fontsize=6.2, color=TW_ZINC, va="center", ha="left")

    for yi, v in zip(y, vals):
        halo = dict(facecolor="white", edgecolor="none", pad=0.9, alpha=0.92) if v < 1e-16 else None
        ax1.text(v * 1.5, yi, f"{v:.2e}", va="center", ha="left", fontsize=6.3, color=TW_ZINC_INK, bbox=halo)

    # Panel B: Warped 5D {3,3,3,4,3} IR suppression vs bulk localization c
    c_vals = np.array([-0.50, 0.00, 1.0 / 17.0, 0.25, 0.50, 0.60, 0.75, 1.00])
    dc_cont = np.array([1.064e-36, 7.295e-20, 6.680e-18, 1.350e-11, 2.534e-4, 2.001e-3, 5.000e-3, 1.000e-2])
    dc_disc = np.array([4.545e-37, 4.508e-20, 4.332e-18, 1.032e-11, 2.381e-4, 1.751e-3, 3.820e-3, 6.180e-3])

    ax2.axvspan(0.50, 1.05, color=TW_PINK, alpha=0.08, zorder=0)
    ax2.axvline(0.50, color=TW_PINK, linestyle="--", linewidth=0.8)
    ax2.axhline(1e-15, color=TW_EMERALD, linestyle="--", linewidth=0.9, label=r"Crab bound ($10^{-15}$)")

    ax2.semilogy(c_vals, dc_cont, "-o", color=TW_BLUE, linewidth=1.3, markersize=4.0, label=r"Continuous AdS$_5$ overlap")
    ax2.semilogy(c_vals, dc_disc, "--s", color=TW_VIOLET, linewidth=1.2, markersize=3.6, label="Discrete 41-cell overlap")

    ax2.set_xlim(-0.56, 1.05)
    ax2.set_ylim(1e-38, 2e-1)
    ax2.set_xlabel(r"Bulk localization parameter $c$")
    ax2.set_ylabel(r"Infrared splitting $|\Delta c_{\mathrm{IR}}|$")
    ax2.set_title("B. Warped 5D IR Suppression", loc="left", pad=6)
    style_ax(ax2, grid_axis="both")

    ax2.text(0.78, 1e-11, "UV-localized\n" + r"$O(1)$ floor" + "\n(exposed)", ha="center", va="center",
             fontsize=6.4, color=TW_PINK, fontweight="bold")
    ax2.text(-0.22, 1e-9, "IR-localized\n(passes)", ha="center", va="center",
             fontsize=6.4, color=TW_EMERALD, fontweight="bold")
    ax2.legend(loc="lower right", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.96, fontsize=6.4)

    fig.tight_layout(pad=0.7, w_pad=1.3)
    fig.savefig(OUT_DIR / "fig1-lorentz-boundary.pdf", bbox_inches="tight")
    plt.close(fig)


def make_fig2():
    """Fig 2: D4 high-order L<=8 SDP bootstrap brackets & width tightening."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.5, 3.05))

    beta = np.array([0.35, 0.50, 0.75, 1.00, 1.25, 1.50, 2.00, 3.00, 4.00, 6.00])
    l4_w = np.array([0.5988, 0.6930, 0.7808, 0.8300, 0.8612, 0.8829, 0.9107, 0.9395, 0.9543, 0.9693])
    l6_lo = np.array([0.0413, 0.0453, 0.0467, 0.0465, 0.0454, 0.0444, 0.0421, 0.0384, 0.0353, 0.0312])
    l6_hi = np.array([0.3358, 0.5060, 0.6567, 0.7388, 0.7895, 0.8238, 0.8672, 0.9112, 0.9333, 0.9554])
    # Exact verified table widths (zero rounding drift)
    l6_w = np.array([0.2945, 0.4608, 0.6100, 0.6923, 0.7441, 0.7794, 0.8252, 0.8729, 0.8980, 0.9242])

    l8_lo_comb = np.array([0.0703, 0.0863, 0.1021, 0.1110, 0.1168, 0.1207, 0.2015, 0.3940, 0.5137, 0.6467])
    l8_hi = np.array([0.2964, 0.4582, 0.6237, 0.7132, 0.7677, 0.8050, 0.8524, 0.9009, 0.9254, 0.9502])
    l8_w_pure = np.array([0.2261, 0.3719, 0.5216, 0.6022, 0.6509, 0.6843, 0.7266, 0.7697, 0.7915, 0.8134])
    l8_lo_pure = l8_hi - l8_w_pure
    l8_w_comb = np.array([0.2261, 0.3719, 0.5216, 0.6022, 0.6509, 0.6843, 0.6509, 0.5068, 0.4117, 0.3034])

    z4_w_comb = np.array([0.4911, 0.6192, 0.7285, 0.7865, 0.8221, 0.8464, 0.7245, 0.5583, 0.4580, 0.3362])
    mc_su2 = np.array([0.08928, 0.12959, 0.20457, 0.29721, 0.43759, 0.59590, 0.71673, 0.81848, 0.86595, 0.91196])

    # Panel A: Brackets vs Live L=6 SU(2) MC (legend placed cleanly below panel)
    ax1.fill_between(beta, l6_lo, l6_hi, color=TW_BLUE, alpha=0.14, label=r"$D_4$ $L \leq 6$ baseline")
    ax1.fill_between(beta, l8_lo_comb, l8_hi, color=TW_VIOLET, alpha=0.22, label=r"$D_4$ $L \leq 8$ combined")
    ax1.plot(beta, l8_hi, color=TW_VIOLET, linewidth=1.2)
    ax1.plot(beta, l8_lo_comb, color=TW_VIOLET, linewidth=1.2)
    ax1.plot(beta, l8_lo_pure, color=TW_VIOLET, linewidth=1.0, linestyle="--", label=r"$L \leq 8$ pure SDP lo")
    ax1.plot(beta, mc_su2, "o-", color=TW_EMERALD, linewidth=1.25, markersize=3.8, label=r"Live $L = 6$ $\mathrm{SU}(2)$ MC")

    ax1.set_xlim(0.2, 6.2)
    ax1.set_ylim(0.0, 1.02)
    ax1.set_xlabel(r"Bare coupling $\beta_{D_4}$")
    ax1.set_ylabel(r"Plaquette expectation $u_P$")
    ax1.set_title(r"A. $D_4$ $\mathrm{SU}(2)$ Bootstrap vs Live MC", loc="left", pad=6)
    style_ax(ax1, grid_axis="both")
    ax1.legend(loc="upper center", bbox_to_anchor=(0.48, -0.23), ncol=2, frameon=True,
               facecolor="white", edgecolor=TW_ZINC_RULE, fontsize=6.1, columnspacing=0.9, handlelength=1.8)

    # Panel B: Width comparison across orders and Z^4 (legend placed cleanly below panel)
    ax2.plot(beta, l4_w, ":", color=TW_ZINC, linewidth=1.1, label=r"$D_4$ $L \leq 4$")
    ax2.plot(beta, l6_w, "-.", color=TW_BLUE, linewidth=1.1, label=r"$D_4$ $L \leq 6$")
    ax2.plot(beta, l8_w_pure, "--", color=TW_VIOLET, linewidth=1.2, label=r"$D_4$ $L \leq 8$ pure SDP")
    ax2.plot(beta, z4_w_comb, "--s", color=TW_PINK, linewidth=1.1, markersize=3.0, label=r"$\mathbb{Z}^4$ ($2\beta$) $L \leq 6$ comb.")
    ax2.plot(beta, l8_w_comb, "-o", color=TW_EMERALD, linewidth=1.35, markersize=3.3, label=r"$D_4$ $L \leq 8$ combined")

    ax2.set_xlim(0.2, 6.2)
    ax2.set_ylim(0.18, 1.03)
    ax2.set_xlabel(r"Bare coupling $\beta_{D_4}$")
    ax2.set_ylabel(r"Bracket width $u_P^{\mathrm{hi}} - u_P^{\mathrm{lo}}$")
    ax2.set_title(r"B. Width Tightening vs $\mathbb{Z}^4$", loc="left", pad=6)
    style_ax(ax2, grid_axis="both")
    ax2.legend(loc="upper center", bbox_to_anchor=(0.48, -0.23), ncol=2, frameon=True,
               facecolor="white", edgecolor=TW_ZINC_RULE, fontsize=5.9, columnspacing=0.8, handlelength=1.7)

    fig.tight_layout(pad=0.6, w_pad=1.3)
    fig.savefig(OUT_DIR / "fig2-d4-sdp-bootstrap.pdf", bbox_inches="tight")
    plt.close(fig)


def make_fig3():
    """Fig 3: Near-threshold qLDPC BP-OSD-2 shootout (p1 with Wilson CIs & clock vs lifetime)."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.5, 2.90), gridspec_kw={"width_ratios": [1.10, 1.0]})

    names = [
        r"$2T\!\times\!\mathbb{Z}_8$ $\mathbb{F}_2$ ($g\!=\!8$)",
        r"$2T\!\times\!\mathbb{Z}_8$ $\mathbb{F}_3$ ($g\!=\!8$)",
        r"4D Twist $\mathbb{F}_2$ ($R\!=\!1$)",
        r"IBM BB12 ($R\!=\!12$)",
        r"$2T\!\times\!\mathbb{Z}_3$ $\mathbb{F}_2$ ($288$ at)",
        r"$2T\!\times\!\mathbb{Z}_3$ $\mathbb{F}_3$ ($288$ at)",
        r"4D Twist $\mathbb{F}_3$ ($R\!=\!1$)",
        r"Direct $D_4$ $V\!=\!9$",
    ]
    p1 = np.array([1.87e-4, 1.15e-3, 2.91e-3, 3.35e-3, 3.86e-3, 9.63e-3, 1.10e-2, 5.13e-2])
    ci_lo = np.array([0.0, 8.0e-4, 2.5e-3, 2.7e-3, 3.0e-3, 8.5e-3, 1.0e-2, 4.9e-2])
    ci_hi = np.array([2.40e-4, 1.7e-3, 3.4e-3, 4.2e-3, 5.0e-3, 1.1e-2, 1.2e-2, 5.4e-2])
    cols = [TW_EMERALD, TW_BLUE, TW_VIOLET, TW_ZINC_INK, TW_ZINC, TW_ZINC, TW_VIOLET, TW_PINK]
    y = np.arange(len(names))

    ax1.axvline(3.35e-3, color=TW_ZINC, linestyle="--", linewidth=0.8, alpha=0.8, zorder=1)
    halo = dict(facecolor="white", edgecolor="none", pad=0.9, alpha=0.92)
    for i in range(len(names)):
        if i == 0:
            ax1.plot(p1[i], y[i], "*", color=cols[i], markersize=7.5, zorder=4)
            ax1.annotate("", xy=(p1[i] * 0.35, y[i]), xytext=(p1[i], y[i]),
                         arrowprops=dict(arrowstyle="->", color=cols[i], lw=1.2), zorder=4)
            ax1.text(p1[i] * 1.32, y[i], "<1.87e-04 (0/2000)", va="center", ha="left",
                     fontsize=6.2, color=TW_EMERALD, fontweight="bold", bbox=halo, zorder=5)
        else:
            ax1.errorbar(
                p1[i], y[i],
                xerr=[[p1[i] - ci_lo[i]], [ci_hi[i] - p1[i]]],
                fmt="o" if i != 3 else "D",
                color=cols[i], markersize=4.3, elinewidth=1.0, capsize=2.0, zorder=4
            )
            ax1.text(ci_hi[i] * 1.20, y[i], f"{p1[i]:.2e}", va="center", ha="left",
                     fontsize=6.2, color=TW_ZINC_INK, bbox=halo, zorder=5)

    ax1.set_xscale("log")
    ax1.set_xlim(4.8e-5, 3.0e-1)
    ax1.set_yticks(y)
    ax1.set_yticklabels(names)
    ax1.invert_yaxis()
    ax1.set_xlabel(r"Per-logical cycle error $p_1$ (R3, 95% CI)")
    ax1.set_title("A. Near-Threshold BP-OSD-2 Errors", loc="left", pad=6)
    style_ax(ax1, grid_axis="x")

    # Panel B: Clock (Hz) vs Passive Lifetime per atom (s) in Regime 3
    tau = np.array([3.32, 0.941, 0.0103, 0.740, 0.428, 0.299, 0.0048, 0.0018])
    clk = np.array([16.8, 15.2, 222.5, 16.8, 16.8, 15.3, 200.2, 168.2])

    ax2.set_xscale("log")
    ax2.set_xlim(1e-3, 1.5e1)
    ax2.set_ylim(-5, 255)
    style_ax(ax2, grid_axis="both")

    for i in range(len(names)):
        marker = "*" if i == 0 else ("D" if i == 3 else "o")
        ms = 8.0 if i == 0 else 4.8
        ax2.plot(tau[i], clk[i], marker, color=cols[i], markersize=ms, zorder=5)

    ax2.annotate("", xy=(tau[0] * 2.4, clk[0]), xytext=(tau[0] * 1.08, clk[0]),
                 arrowprops=dict(arrowstyle="->", color=TW_EMERALD, lw=1.2))

    ax2.annotate(r"$2T\!\times\!\mathbb{Z}_8$ $\mathbb{F}_2$" + "\n" + r"($>\!3.32\,\mathrm{s}$)",
                 xy=(3.32, 16.8), xytext=(4.6, 76),
                 ha="center", fontsize=6.4, color=TW_EMERALD, fontweight="bold",
                 arrowprops=dict(arrowstyle="-", color=TW_EMERALD, lw=0.7))
    ax2.annotate(r"$2T\!\times\!\mathbb{Z}_8$ $\mathbb{F}_3$",
                 xy=(0.941, 15.2), xytext=(1.25, 122),
                 ha="center", fontsize=6.4, color=TW_BLUE, fontweight="bold",
                 arrowprops=dict(arrowstyle="-", color=TW_BLUE, lw=0.7))
    ax2.annotate("IBM BB12\n(0.74 s)",
                 xy=(0.740, 16.8), xytext=(0.21, 78),
                 ha="center", fontsize=6.4, color=TW_ZINC_INK, fontweight="bold",
                 arrowprops=dict(arrowstyle="-", color=TW_ZINC_INK, lw=0.7))
    ax2.annotate(r"$2T\!\times\!\mathbb{Z}_3$" + "\n" + r"($\mathbb{F}_2, \mathbb{F}_3$)",
                 xy=(0.35, 16.0), xytext=(0.048, 42),
                 ha="center", fontsize=6.4, color=TW_ZINC_INK,
                 arrowprops=dict(arrowstyle="-", color=TW_ZINC_INK, lw=0.7))
    ax2.annotate(r"4D Twist $\mathbb{F}_2$" + "\n" + r"($222.5\,\mathrm{Hz}$)",
                 xy=(0.0103, 222.5), xytext=(0.14, 218),
                 ha="left", fontsize=6.4, color=TW_VIOLET, fontweight="bold",
                 arrowprops=dict(arrowstyle="-", color=TW_VIOLET, lw=0.7))
    ax2.annotate(r"4D Twist $\mathbb{F}_3$",
                 xy=(0.0048, 200.2), xytext=(0.08, 178),
                 ha="left", fontsize=6.3, color=TW_VIOLET,
                 arrowprops=dict(arrowstyle="-", color=TW_VIOLET, lw=0.6))
    ax2.annotate(r"Direct $D_4$ $V\!=\!9$",
                 xy=(0.0018, 168.2), xytext=(0.018, 134),
                 ha="left", fontsize=6.3, color=TW_PINK, fontweight="bold",
                 arrowprops=dict(arrowstyle="-", color=TW_PINK, lw=0.6))

    ax2.set_xlabel(r"Passive lifetime per atom $\tau/\mathrm{atom}$ (s)")
    ax2.set_ylabel("Idealized parallel clock (Hz)")
    ax2.set_title("B. Clock vs Passive Memory", loc="left", pad=6)

    fig.tight_layout(pad=0.7, w_pad=1.2)
    fig.savefig(OUT_DIR / "fig3-lifted-qldpc-shootout.pdf", bbox_inches="tight")
    plt.close(fig)


def make_fig4():
    """Fig 4: Simple 4D D4 Binder crossings & Rough-Haar U(1)_Y D4 vs Z4 comparison."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.5, 2.78))

    bh = np.array([0.830, 0.850, 0.859335, 0.868, 0.876, 0.884, 0.895])
    u128 = np.array([0.157, 0.273, 0.292, 0.353, 0.408, 0.447, 0.506])
    e128 = np.array([0.011, 0.007, 0.011, 0.012, 0.012, 0.012, 0.006])
    u256 = np.array([0.111, 0.198, 0.274, 0.333, 0.421, 0.480, 0.556])
    e256 = np.array([0.014, 0.011, 0.014, 0.018, 0.012, 0.011, 0.006])
    u648 = np.array([0.089, 0.133, 0.225, 0.318, 0.442, 0.548, 0.617])
    e648 = np.array([0.037, 0.036, 0.030, 0.029, 0.016, 0.010, 0.006])

    ax1.axvline(0.859335, color=TW_ZINC, linestyle=":", linewidth=0.95, label=r"$\beta_{\mathrm{BP}} = 0.8593$")
    ax1.axvline(0.86426, color=TW_PINK, linestyle="--", linewidth=0.85, label="Bipartite ctrl 0.8643")
    ax1.axvspan(0.87201 - 0.00218, 0.87201 + 0.00218, color=TW_EMERALD, alpha=0.14)
    ax1.axvline(0.87201, color=TW_EMERALD, linestyle="-", linewidth=0.9)

    ax1.errorbar(bh, u128, yerr=e128, fmt="-o", color=TW_BLUE, linewidth=1.2, markersize=3.5, capsize=2.0, label=r"$D_4$ $[4^4]$ ($N\!=\!128$)")
    ax1.errorbar(bh, u256, yerr=e256, fmt="-s", color=TW_VIOLET, linewidth=1.2, markersize=3.4, capsize=2.0, label=r"$D_4/(4D_4)$ ($N\!=\!256$)")
    ax1.errorbar(bh, u648, yerr=e648, fmt="-^", color=TW_EMERALD, linewidth=1.3, markersize=3.8, capsize=2.0, label=r"$D_4$ $[6^4]$ ($N\!=\!648$)")

    ax1.text(0.8752, 0.08, r"$D_4$ 128 vs 648" + "\n" + r"$0.8720 \pm 0.0022$" + "\n" + r"($+2.72\sigma$)",
             fontsize=6.1, color=TW_EMERALD, fontweight="bold", ha="left", va="bottom")

    ax1.set_xlim(0.827, 0.898)
    ax1.set_ylim(0.03, 0.66)
    ax1.set_xlabel(r"Horizontal coupling $\beta_{\mathrm{horiz}}$")
    ax1.set_ylabel(r"Binder cumulant $U_4$")
    ax1.set_title(r"A. Simple 4D $D_4$ Binder Crossings", loc="left", pad=6)
    style_ax(ax1, grid_axis="both")
    ax1.legend(loc="upper left", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.95, fontsize=6.0)

    vols = np.arange(3)
    w = 0.18
    d4_ind = np.array([0.0496, 0.0510, 0.1151])
    d4_ind_e = np.array([0.0090, 0.0072, 0.0389])
    z4_ind = np.array([0.0219, 0.0138, 0.0335])
    z4_ind_e = np.array([0.0035, 0.0033, 0.0052])

    d4_4v = np.array([0.0494, 0.0547, 0.1560])
    d4_4v_e = np.array([0.0116, 0.0066, 0.0316])
    z4_4v = np.array([0.0201, 0.0090, 0.0250])
    z4_4v_e = np.array([0.0031, 0.0015, 0.0062])

    ax2.bar(vols - 1.5 * w, d4_ind, w, yerr=d4_ind_e, color=TW_PINK, alpha=0.88, capsize=2.0,
            error_kw={"elinewidth": 0.85, "ecolor": TW_ZINC_INK}, label=r"$D_4$ indep. links")
    ax2.bar(vols - 0.5 * w, z4_ind, w, yerr=z4_ind_e, color=TW_BLUE, alpha=0.85, capsize=2.0,
            error_kw={"elinewidth": 0.85, "ecolor": TW_ZINC_INK}, label=r"$\mathbb{Z}^4$ indep. links")
    ax2.bar(vols + 0.5 * w, d4_4v, w, yerr=d4_4v_e, color=TW_VIOLET, alpha=0.85, capsize=2.0,
            error_kw={"elinewidth": 0.85, "ecolor": TW_ZINC_INK}, label=r"$D_4$ matched $4V$")
    ax2.bar(vols + 1.5 * w, z4_4v, w, yerr=z4_4v_e, color=TW_EMERALD, alpha=0.85, capsize=2.0,
            error_kw={"elinewidth": 0.85, "ecolor": TW_ZINC_INK}, label=r"$\mathbb{Z}^4$ matched $4V$")

    ax2.text(0 - 0.5 * w, 0.068, "2.3–2.5" + r"$\times$", ha="center", fontsize=6.2, color=TW_ZINC_INK, fontweight="bold")
    ax2.text(1 - 0.5 * w, 0.072, "3.7–6.1" + r"$\times$", ha="center", fontsize=6.2, color=TW_ZINC_INK, fontweight="bold")
    ax2.text(2 + 0.0 * w, 0.204, "3.4–6.2" + r"$\times$", ha="center", fontsize=6.2, color=TW_PINK, fontweight="bold",
             bbox=dict(facecolor="white", edgecolor="none", pad=0.8, alpha=0.9))

    ax2.set_xticks(vols)
    ax2.set_xticklabels([r"$N\!=\!8$", r"$N\!=\!16$", r"$N\!=\!32$"])
    ax2.set_ylim(0.0, 0.228)
    ax2.set_xlabel("Matched four-torus volume")
    ax2.set_ylabel(r"$\mathbf{16}_L$ rough-Haar phase RMS")
    ax2.set_title(r"B. Rough-Haar $\mathrm{U}(1)_Y$ Phase RMS", loc="left", pad=6)
    style_ax(ax2, grid_axis="y")
    ax2.legend(loc="upper left", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.95, fontsize=6.0)

    fig.tight_layout(pad=0.7, w_pad=1.3)
    fig.savefig(OUT_DIR / "fig4-d4-gauge-chiral-overlap.pdf", bbox_inches="tight")
    plt.close(fig)


if __name__ == "__main__":
    make_fig1()
    make_fig2()
    make_fig3()
    make_fig4()
    print("Generated 4 polished vector PDF figures in", OUT_DIR)
