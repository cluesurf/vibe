#!/usr/bin/env python3
"""Optional standalone matplotlib reproduction of the three Preprint 0059 figures from results-full.json.

Note: paper.tex compiles all three figures natively via inline pgfplots/TikZ without depending
on external PDFs. This helper mirrors the exact inline pgfplots labels, axes, and data directly
from results-full.json for standalone inspection.
"""

import json
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

ROOT = Path(__file__).resolve().parents[3]
DATA_PATH = ROOT / "code/compute/physics/yang-mills-3d-crossover-mass-gap-rust/data/results-full.json"
OUT_DIR = Path(__file__).resolve().parent

TW_VIOLET = "#6D28D9"
TW_BLUE = "#1D4ED8"
TW_EMERALD = "#047857"
TW_PINK = "#BE185D"
TW_ZINC_INK = "#27272A"
TW_ZINC = "#52525B"
TW_ZINC_RULE = "#D4D4D8"

plt.rcParams.update({
    "font.family": "serif",
    "font.serif": ["Computer Modern Roman", "CMU Serif", "DejaVu Serif"],
    "mathtext.fontset": "cm",
    "font.size": 8.5,
    "axes.titlesize": 9.0,
    "axes.labelsize": 8.5,
    "xtick.labelsize": 7.8,
    "ytick.labelsize": 7.8,
    "legend.fontsize": 7.3,
    "axes.edgecolor": TW_ZINC,
    "axes.linewidth": 0.7,
    "xtick.color": TW_ZINC_INK,
    "ytick.color": TW_ZINC_INK,
    "text.color": TW_ZINC_INK,
    "axes.labelcolor": TW_ZINC_INK,
    "savefig.bbox": "tight",
    "savefig.pad_inches": 0.04,
})

with open(DATA_PATH, "r", encoding="utf-8") as fh:
    DATA = json.load(fh)


def style_axis(ax):
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.grid(True, linestyle=":", linewidth=0.5, color=TW_ZINC_RULE, alpha=0.9)
    ax.set_axisbelow(True)


def make_fig1():
    p1 = DATA["pillar1_sharp_single_slab_purity"]
    u3_star = p1["threshold_3d"]
    lean_3d = p1["lean_basin_3d"]
    u4_star = p1["threshold_4d"]
    beta_d3 = p1["dobrushin_ceiling_3d_z3"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.5, 2.75))

    # Panel (a): 3D SU(2) C_3(n_0; beta)
    r3_n2 = [r for r in p1["su2_3d_antipodal_swap"] if r["base_thickness"] == 2]
    r3_n3 = [r for r in p1["su2_3d_antipodal_swap"] if r["base_thickness"] == 3]

    ax1.axhspan(-0.10, u3_star, color=TW_EMERALD, alpha=0.10, zorder=0)
    ax1.axhline(u3_star, color=TW_EMERALD, linewidth=1.0, linestyle="-", label=rf"$u_*^{{(3)}} = {u3_star:.4f}$")
    ax1.axhline(lean_3d, color=TW_EMERALD, linewidth=0.85, linestyle="--", label=r"Lean basin $1/18$")
    ax1.axvline(beta_d3, color=TW_ZINC, linewidth=0.9, linestyle=":", label=rf"Dobrushin $\beta_D = {beta_d3:.3f}$")

    ax1.errorbar(
        [r["beta"] for r in r3_n2],
        [r["purity_defect"] for r in r3_n2],
        yerr=[r["standard_error"] for r in r3_n2],
        fmt="o-",
        color=TW_VIOLET,
        markersize=4.0,
        linewidth=1.1,
        capsize=2.0,
        elinewidth=0.8,
        label=r"3D $\mathrm{SU}(2),\; n_0 = 2$",
    )
    ax1.errorbar(
        [r["beta"] for r in r3_n3],
        [r["purity_defect"] for r in r3_n3],
        yerr=[r["standard_error"] for r in r3_n3],
        fmt="s-",
        color=TW_BLUE,
        markersize=4.0,
        linewidth=1.1,
        capsize=2.0,
        elinewidth=0.8,
        label=r"3D $\mathrm{SU}(2),\; n_0 = 3$",
    )
    ax1.set_xlim(0.3, 4.15)
    ax1.set_ylim(-0.10, 1.08)
    ax1.set_xlabel(r"Coupling $\beta$")
    ax1.set_ylabel(r"Single-slab defect $C_3(n_0;\,\beta)$")
    ax1.set_title(r"(a) 3D $\mathrm{SU}(2)$ clearance past $\beta_D$", pad=5)
    style_axis(ax1)
    ax1.legend(loc="upper left", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.95)

    # Panel (b): 4D SU(2) crossover collapse vs 4D U(1) Coulomb control
    r4_n2 = [r for r in p1["su2_4d_antipodal_swap"] if r["base_thickness"] == 2]
    r4_n3 = [r for r in p1["su2_4d_antipodal_swap"] if r["base_thickness"] == 3]
    u1_n2 = [r for r in p1["u1_4d_negative_control"] if r["base_thickness"] == 2]
    u1_n3 = [r for r in p1["u1_4d_negative_control"] if r["base_thickness"] == 3]

    c4_n2_b22 = next(r["purity_defect"] for r in r4_n2 if abs(r["beta"] - 2.2) < 1e-9)
    c4_n3_b22 = next(r["purity_defect"] for r in r4_n3 if abs(r["beta"] - 2.2) < 1e-9)
    drop_ratio = c4_n2_b22 / c4_n3_b22

    ax2.axhline(u4_star, color=TW_EMERALD, linewidth=0.9, linestyle="--", label=rf"$u_*^{{(4)}} = {u4_star:.4f}$")
    ax2.errorbar(
        [r["beta"] for r in r4_n2],
        [r["purity_defect"] for r in r4_n2],
        yerr=[r["standard_error"] for r in r4_n2],
        fmt="o-",
        color=TW_VIOLET,
        markersize=4.0,
        linewidth=1.1,
        capsize=2.0,
        elinewidth=0.8,
        label=r"4D $\mathrm{SU}(2),\; n_0 = 2$",
    )
    ax2.errorbar(
        [r["beta"] for r in r4_n3],
        [r["purity_defect"] for r in r4_n3],
        yerr=[r["standard_error"] for r in r4_n3],
        fmt="s-",
        color=TW_BLUE,
        markersize=4.0,
        linewidth=1.1,
        capsize=2.0,
        elinewidth=0.8,
        label=r"4D $\mathrm{SU}(2),\; n_0 = 3$",
    )
    ax2.errorbar(
        [r["beta"] for r in u1_n2],
        [r["purity_defect"] for r in u1_n2],
        yerr=[r["standard_error"] for r in u1_n2],
        fmt="D--",
        color=TW_PINK,
        mfc="white",
        markersize=4.2,
        linewidth=0.95,
        capsize=2.0,
        elinewidth=0.8,
        label=r"4D $\mathrm{U}(1),\; n_0 = 2$",
    )
    ax2.errorbar(
        [r["beta"] for r in u1_n3],
        [r["purity_defect"] for r in u1_n3],
        yerr=[r["standard_error"] for r in u1_n3],
        fmt="D-",
        color=TW_PINK,
        markersize=4.2,
        linewidth=1.0,
        capsize=2.0,
        elinewidth=0.8,
        label=r"4D $\mathrm{U}(1),\; n_0 = 3$",
    )
    ax2.annotate(
        "",
        xy=(2.20, 3.70),
        xytext=(2.20, 12.10),
        arrowprops=dict(arrowstyle="->", color=TW_BLUE, lw=0.9),
    )
    ax2.text(2.23, 10.60, f"${drop_ratio:.1f}\\times$\ndrop", fontsize=7.0, color=TW_BLUE, ha="left", va="center")
    ax2.set_xlim(0.4, 2.52)
    ax2.set_ylim(-0.9, 14.6)
    ax2.set_xlabel(r"Coupling $\beta$")
    ax2.set_ylabel(r"Single-slab defect $C_4(n_0;\,\beta)$")
    ax2.set_title(r"(b) 4D $\mathrm{SU}(2)$ vs. $\mathrm{U}(1)$ Coulomb", pad=5)
    style_axis(ax2)
    ax2.legend(loc="upper left", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.95, ncol=1)

    plt.tight_layout(w_pad=1.6)
    fig.savefig(OUT_DIR / "fig1_purity_contraction.pdf")
    plt.close(fig)


def make_fig2():
    p2 = DATA["pillar2_lott_oneill_quotient_curvature"]
    iso_ref = p2["watson_3d_isotropic_boost_reference"]
    cfgs = p2["configurations"]
    l2 = [c for c in cfgs if c["label"].startswith("thermal_l2_")]
    l3 = [c for c in cfgs if c["label"].startswith("thermal_l3_")]
    para = p2["paramagnetic_commutator_obstruction"]
    torus_modes = p2["horizontal_torus_paramagnetic_modes"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.5, 2.75))

    # Panel (a): Lott-O'Neill minimum quotient boost growth L=2 -> L=3
    ax1.axhline(iso_ref, color=TW_EMERALD, linestyle="--", linewidth=0.95, label=rf"Isotropic ref. ${iso_ref:.3f}$")
    ax1.axhline(0.0, color=TW_ZINC, linestyle=":", linewidth=0.9, label=r"Abelian $\mathrm{U}(1)$ ($0$)")
    ax1.plot(
        [c["beta"] for c in l2],
        [c["quotient_boost_minimum"] for c in l2],
        "o-",
        color=TW_BLUE,
        markersize=4.2,
        linewidth=1.15,
        label=r"$L = 2$ ($H = 48$)",
    )
    ax1.plot(
        [c["beta"] for c in l3],
        [c["quotient_boost_minimum"] for c in l3],
        "s-",
        color=TW_EMERALD,
        markersize=4.2,
        linewidth=1.15,
        label=r"$L = 3$ ($H = 162$)",
    )
    ax1.set_xscale("log")
    ax1.set_xlim(0.21, 14.5)
    ax1.set_ylim(-0.15, 2.15)
    ax1.set_xlabel(r"Coupling $\beta$ (log scale)")
    ax1.set_ylabel(r"$\lambda_{\min}(2 A^* A + T^* T)$")
    ax1.set_title(r"(a) Quotient boost on $\mathcal{A}/\mathcal{G}$", pad=5)
    style_axis(ax1)
    ax1.legend(loc="center right", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.95)

    # Panel (b): Ambient -4 sin(theta) exact obstruction + horizontal L=2,3 periodic-torus modes
    thetas = np.linspace(0.0, 1.57, 200)
    ax2.plot(thetas, -4.0 * np.sin(thetas), "-", color=TW_PINK, linewidth=1.25, label=r"Ambient $-4\sin\theta$")
    ax2.plot(
        [r["flux_angle_radians"] for r in para],
        [r["numeric_second_derivative"] for r in para],
        "o",
        color=TW_VIOLET,
        markersize=4.3,
        markeredgewidth=0.7,
        label="Numeric 1-plaq.",
    )
    l2_torus = [r for r in torus_modes if r["extent"] == 2]
    l3_torus = [r for r in torus_modes if r["extent"] == 3]
    for r3 in l3_torus:
        r2 = next(r for r in l2_torus if abs(r["link_angle_alpha"] - r3["link_angle_alpha"]) < 1e-12)
        assert abs(r2["horizontal_wilson_hessian_minimum"] - r3["horizontal_wilson_hessian_minimum"]) < 1e-10
    ax2.plot(
        [r["plaquette_flux_angle_theta"] for r in l2_torus],
        [r["horizontal_wilson_hessian_minimum"] for r in l2_torus],
        "s-",
        color=TW_BLUE,
        markersize=4.0,
        linewidth=1.1,
        label=r"Horiz. $L = 2, 3$ torus",
    )
    ax2.axhline(0.0, color=TW_ZINC, linestyle=":", linewidth=0.95, label=r"Abelian $\mathrm{U}(1)$ ($0$)")
    ax2.set_xlim(-0.04, 1.62)
    ax2.set_ylim(-4.35, 0.45)
    ax2.set_xlabel(r"Background flux angle $\theta$ (rad)")
    ax2.set_ylabel("Hessian curvature")
    ax2.set_title("(b) Ambient vs. horizontal torus modes", pad=5)
    style_axis(ax2)
    ax2.legend(loc="lower left", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.95)

    plt.tight_layout(w_pad=1.6)
    fig.savefig(OUT_DIR / "fig2_lott_oneill_obstruction.pdf")
    plt.close(fig)


def make_fig3():
    p3 = DATA["pillar3_karabali_nair_wzw_and_spin_network"]
    conv = p3["h3_vs_s3_geodesic_convexity"]
    ks = p3["kogut_susskind_crossover_curve"]

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(6.5, 2.75))

    # Panel (a): H^3 global Dirichlet convexity vs compact S^3 concavity
    amps = [r["amplitude"] for r in conv]
    h3_min = [r["h3_hessian_minimum"] for r in conv]
    s3_min = [r["s3_hessian_minimum"] for r in conv]

    ax1.axhline(0.0, color=TW_ZINC, linestyle=":", linewidth=0.9)
    ax1.plot(amps, h3_min, "s-", color=TW_EMERALD, markersize=4.5, linewidth=1.2, label=r"$\mathbb{H}^3 = \mathrm{SL}(2,\mathbb{C})/\mathrm{SU}(2)$")
    ax1.plot(amps, s3_min, "o-", color=TW_PINK, markersize=4.5, linewidth=1.2, label=r"Compact $S^3 \cong \mathrm{SU}(2)$")
    ax1.set_xlim(-0.15, 3.15)
    ax1.set_ylim(-6.0, 60.0)
    ax1.set_xlabel(r"Field roughness amplitude $A$")
    ax1.set_ylabel(r"Min. Hessian $\lambda_{\min}$")
    ax1.set_title(r"(a) $3 \times 3$ Dirichlet $\mathbb{H}^3$ vs. $S^3$", pad=5)
    style_axis(ax1)
    ax1.legend(loc="upper left", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.95)

    # Panel (b): 2+1D SU(2) 2-plaquette Kogut-Susskind crossover gap
    betas = [r["beta"] for r in ks]
    g2_1 = [r["two_plaquette_first_gap"] for r in ks]
    g2_2 = [r["two_plaquette_second_gap"] for r in ks]
    g1_1 = [r["single_plaquette_first_gap"] for r in ks]
    m0 = [r["karabali_nair_bare_mass_m0"] for r in ks]

    ax2.plot(betas, g2_1, "s-", color=TW_VIOLET, markersize=4.0, linewidth=1.2, label=r"2-plaq. $\Delta_1$ ($j_{\max}=5$)")
    ax2.plot(betas, g2_2, "^--", color=TW_BLUE, markersize=3.8, linewidth=0.95, label=r"2-plaq. $\Delta_2$ ($j_{\max}=5$)")
    ax2.plot(betas, g1_1, ":", color=TW_ZINC, linewidth=1.0, label=r"1-plaq. $\Delta_1$")
    ax2.plot(betas, m0, "-.", color=TW_EMERALD, linewidth=1.05, label=r"Bare KN $m_0 = g^2/\pi$")
    ax2.set_xscale("log")
    ax2.set_yscale("log")
    ax2.set_xlim(0.21, 14.0)
    ax2.set_ylim(0.08, 34.0)
    ax2.set_xlabel(r"Coupling $\beta = 4/g^2$ (log scale)")
    ax2.set_ylabel("Spectral gap (log)")
    ax2.set_title(r"(b) $2+1\mathrm{D}$ spin-network spectrum", pad=5)
    style_axis(ax2)
    ax2.legend(loc="lower left", frameon=True, facecolor="white", edgecolor=TW_ZINC_RULE, framealpha=0.95)

    plt.tight_layout(w_pad=1.6)
    fig.savefig(OUT_DIR / "fig3_karabali_nair_spectrum.pdf")
    plt.close(fig)


if __name__ == "__main__":
    make_fig1()
    make_fig2()
    make_fig3()
    print("Generated fig1_purity_contraction.pdf, fig2_lott_oneill_obstruction.pdf, fig3_karabali_nair_spectrum.pdf")
