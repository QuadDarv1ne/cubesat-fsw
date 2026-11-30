# -*- coding: utf-8 -*-
"""Генерация рисунков 1 и 3 для статьи о бортовом ПО кубсатов."""
import os

import matplotlib

matplotlib.use("Agg")
import matplotlib.font_manager as fm
import matplotlib.pyplot as plt
import numpy as np

FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/chinese/NotoSansSC-Regular.ttf",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    "C:/Windows/Fonts/msyh.ttc",
    "C:/Windows/Fonts/arial.ttf",
]
for _font in FONT_CANDIDATES:
    if os.path.exists(_font):
        try:
            fm.fontManager.addfont(_font)
        except Exception:
            pass
        break

plt.rcParams["font.sans-serif"] = ["DejaVu Sans", "Noto Sans SC", "Arial", "Segoe UI"]
plt.rcParams["axes.unicode_minus"] = False

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
os.makedirs(OUT, exist_ok=True)

TEXT = "#1A1A1A"
GRID = "#D9D9D9"

# ---------------- Рисунок 1: динамика запусков ----------------
# Данные: Nanosats Database (Kulu E., IAC-24-B4.6A.13, рис. 3)
years = [2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023]
launched = [88, 129, 142, 297, 244, 188, 162, 329, 334, 390]

fig, ax = plt.subplots(figsize=(9.5, 5.2), constrained_layout=True)
bars = ax.bar([str(y) for y in years], launched,
              color="#3D6B9E", width=0.62, edgecolor="#1F3B5B", linewidth=0.6)
bars[-1].set_color("#B84A39")
bars[-1].set_edgecolor("#7A2E22")
for b, v in zip(bars, launched):
    ax.text(b.get_x() + b.get_width() / 2, b.get_height() + 6, str(v),
            ha="center", va="bottom", fontsize=10, color=TEXT)
ax.annotate("рекорд 2023 г.", xy=(9, 390), xytext=(6.6, 400),
            fontsize=10, color="#B84A39",
            arrowprops=dict(arrowstyle="->", color="#B84A39", lw=1.0))
ax.set_ylabel("Запущено наноспутников, шт.", fontsize=11, color=TEXT)
ax.set_ylim(0, 430)
ax.spines[["top", "right"]].set_visible(False)
ax.grid(axis="y", alpha=0.4, color=GRID, linestyle="--", linewidth=0.7)
ax.tick_params(axis="both", labelsize=10, colors=TEXT)
fig.savefig(f"{OUT}/fig1_dynamics.png", dpi=200, facecolor="white", edgecolor="none")
plt.close(fig)
print("fig1 OK:", sum(launched), "= сумма 2014-2023")

# ---------------- Рисунок 3: сравнение платформ ----------------
criteria = ["Открытый\nкод", "Полётная\nквалификация", "Переносимость\nмежду ОС и ОА",
            "Экосистема\nи документация", "Готовые сервисы\nполётного ПО"]
platforms = {
    "NASA cFS":       [2, 2, 2, 2, 2],
    "F Prime (F')":   [2, 2, 1, 1, 2],
    "KubOS":          [2, 1, 1, 1, 1],
    "FreeRTOS/Zephyr": [2, 1, 2, 2, 0],
}
colors = ["#2E5E8C", "#B84A39", "#3F8A5A", "#B08A2E"]

x = np.arange(len(criteria))
n = len(platforms)
width = 0.8 / n
fig, ax = plt.subplots(figsize=(9.5, 5.0), constrained_layout=True)
for i, (name, vals) in enumerate(platforms.items()):
    offset = (i - n / 2 + 0.5) * width
    bars = ax.bar(x + offset, vals, width * 0.92, label=name,
                  color=colors[i], edgecolor="white", linewidth=0.5)
    for b, v in zip(bars, vals):
        ax.text(b.get_x() + b.get_width() / 2, b.get_height() + 0.04, str(v),
                ha="center", va="bottom", fontsize=9, color=TEXT)
ax.set_xticks(x)
ax.set_xticklabels(criteria, fontsize=9.5, color=TEXT)
ax.set_yticks([0, 1, 2])
ax.set_yticklabels(["нет (0)", "частично (1)", "да (2)"], fontsize=10, color=TEXT)
ax.set_ylim(0, 2.45)
ax.spines[["top", "right"]].set_visible(False)
ax.grid(axis="y", alpha=0.4, color=GRID, linestyle="--", linewidth=0.7)
ax.legend(fontsize=10, frameon=False, ncol=4, loc="upper center",
          bbox_to_anchor=(0.5, 1.13))
fig.savefig(f"{OUT}/fig3_platforms.png", dpi=200, facecolor="white", edgecolor="none")
plt.close(fig)
print("fig3 OK")
