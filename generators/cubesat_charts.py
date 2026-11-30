# -*- coding: utf-8 -*-
"""Графики для статьи о кубсатах (русские подписи, DejaVu Sans)."""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import os

import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "charts")
os.makedirs(OUT, exist_ok=True)

plt.rcParams["font.family"] = "DejaVu Sans"
plt.rcParams["axes.unicode_minus"] = False

GRID = "#E0E0E0"
TEXT = "#333333"
C1 = "#4C6A92"   # основной сдержанный синий
C2 = "#8B7E5A"   # акцент (сдержанный песочный)
C3 = "#7A9464"
C4 = "#9C6B64"

# ------------------------------------------------------------------
# Рис. 1. Накопленная численность запущенных наноспутников
# ------------------------------------------------------------------
def fig1():
    # Опорные точки (данные Nanosats Database / обзоров E. Kulu):
    # 30.06.2003 — первые 6 кубсатов; 01.08.2022 — 2068;
    # 30.09.2024 — 2714; 31.07.2026 — 3417
    x = [2003.0, 2022.58, 2024.75, 2026.58]
    y = [6, 2068, 2714, 3417]
    lbl = ["6", "2068", "2714", "3417"]

    fig, ax = plt.subplots(figsize=(10, 5.6), constrained_layout=True)
    ax.plot(x, y, marker="o", markersize=8, linewidth=2.2, color=C1,
            markerfacecolor=C1, markeredgecolor="white", markeredgewidth=1.2,
            zorder=3)
    xs = np.linspace(2003, 2026.58, 300)
    ys = np.interp(xs, x, y)
    ax.fill_between(xs, ys, color=C1, alpha=0.10, zorder=1)

    for xi, yi, li in zip(x, y, lbl):
        ax.annotate(li, xy=(xi, yi), xytext=(0, 14),
                    textcoords="offset points", ha="center",
                    fontsize=12, fontweight="bold", color=C1)

    # среднегодовые темпы (расчёт по опорным точкам) — под/над кривой, без наложений
    ax.annotate("≈ 105 апп./год\n(2003–2022)", xy=(2011, 1450),
                ha="center", fontsize=10.5, color=TEXT)
    ax.annotate("≈ 300 апп./год\n(2022–2024)", xy=(2023.7, 1450),
                ha="center", fontsize=10.5, color=TEXT)
    ax.annotate("≈ 380 апп./год\n(2024–2026)", xy=(2025.8, 2050),
                ha="center", fontsize=10.5, color=TEXT)

    ax.set_xlim(2001, 2028)
    ax.set_ylim(0, 3900)
    ax.set_xticks([2003, 2008, 2013, 2018, 2022, 2026])
    ax.set_ylabel("Накопленное число запущенных аппаратов, шт.",
                  fontsize=12, color=TEXT)
    ax.set_xlabel("Год", fontsize=12, color=TEXT)
    ax.spines[["top", "right"]].set_visible(False)
    ax.grid(axis="y", alpha=0.35, color=GRID)
    ax.tick_params(labelsize=11, colors=TEXT)

    fig.savefig(f"{OUT}/fig1_launches.png", dpi=200,
                facecolor="white", edgecolor="none")
    plt.close(fig)

# ------------------------------------------------------------------
# Рис. 2. Прогноз мирового рынка CubeSat (два источника)
# ------------------------------------------------------------------
def fig2():
    sources = ["SNS Insider\n(2025 → 2035)", "Fortune Business\nInsights (2026 → 2034)"]
    base = [0.52, 0.59]
    forecast = [2.80, 1.37]
    cagr = ["CAGR 18,3 %", "CAGR 11,2 %"]

    fig, ax = plt.subplots(figsize=(9, 5.4), constrained_layout=True)
    xpos = np.arange(len(sources))
    w = 0.32

    b1 = ax.bar(xpos - w / 2, base, w, label="Базовый год", color=C1,
                edgecolor="white")
    b2 = ax.bar(xpos + w / 2, forecast, w, label="Прогноз", color=C3,
                edgecolor="white")

    for bar, v in list(zip(b1, base)) + list(zip(b2, forecast)):
        ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 0.05,
                f"{v:.2f}", ha="center", va="bottom", fontsize=12,
                fontweight="bold", color=TEXT)

    # CAGR — горизонтально над столбцами прогноза
    for i, cg in enumerate(cagr):
        ax.text(xpos[i] + w / 2, forecast[i] + 0.33, cg, ha="center",
                va="bottom", fontsize=11, color="#4A6A50")

    ax.set_xticks(xpos)
    ax.set_xticklabels(sources, fontsize=11)
    ax.set_ylabel("Объём мирового рынка CubeSat, млрд долл. США",
                  fontsize=12, color=TEXT)
    ax.set_ylim(0, 3.6)
    ax.legend(fontsize=11, frameon=False, loc="upper left")
    ax.spines[["top", "right"]].set_visible(False)
    ax.grid(axis="y", alpha=0.35, color=GRID)
    ax.tick_params(labelsize=11, colors=TEXT)

    fig.savefig(f"{OUT}/fig2_market.png", dpi=200,
                facecolor="white", edgecolor="none")
    plt.close(fig)

# ------------------------------------------------------------------
# Рис. 3. Радар: сравнение фреймворков бортового ПО
# ------------------------------------------------------------------
def fig3():
    categories = ["Полётное\nнаследие", "Модульность\nархитектуры",
                  "Доступность\nдля новичков", "Документация\nи экосистема",
                  "Наземный\nсегмент", "Ресурсо-\nэффективность"]
    series = {
        "NASA cFS": [9, 9, 5, 7, 6, 6],
        "F Prime (JPL)": [8, 9, 6, 8, 9, 5],
        "KubOS / Cube-OS": [5, 7, 7, 5, 7, 4],
        "Zephyr": [4, 8, 7, 9, 5, 9],
    }
    colors = [C1, C2, C3, C4]

    fig, ax = plt.subplots(figsize=(8, 8), subplot_kw=dict(polar=True),
                           constrained_layout=True)
    n = len(categories)
    angles = np.linspace(0, 2 * np.pi, n, endpoint=False).tolist()
    angles += angles[:1]

    for (name, values), col in zip(series.items(), colors):
        vals = values + values[:1]
        ax.plot(angles, vals, linewidth=2, label=name, color=col)
        ax.fill(angles, vals, alpha=0.12, color=col)

    ax.set_xticks(angles[:-1])
    ax.set_xticklabels(categories, fontsize=10.5, color=TEXT)
    ax.set_ylim(0, 10)
    ax.set_yticks([2, 4, 6, 8, 10])
    ax.set_yticklabels(["2", "4", "6", "8", "10"], fontsize=9, color="#888888")
    ax.grid(color=GRID, alpha=0.8)
    ax.spines["polar"].set_color(GRID)
    ax.legend(loc="upper right", bbox_to_anchor=(1.28, 1.12), fontsize=10,
              frameon=False)

    fig.savefig(f"{OUT}/fig3_radar.png", dpi=200,
                facecolor="white", edgecolor="none")
    plt.close(fig)

if __name__ == "__main__":
    fig1(); fig2(); fig3()
    for f in sorted(os.listdir(OUT)):
        p = os.path.join(OUT, f)
        print(f, os.path.getsize(p), "bytes")
