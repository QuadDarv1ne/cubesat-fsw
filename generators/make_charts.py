# -*- coding: utf-8 -*-
"""Генерация трёх рисунков для статьи о бортовом ПО кубсатов."""
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

plt.rcParams["font.sans-serif"] = ["DejaVu Sans"]
plt.rcParams["axes.unicode_minus"] = False

import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "figs")
C_BAR = "#7A8BA0"     # сине-серый (столбцы)
C_LINE = "#8B7E5A"    # приглушённый золотой (акцент академической палитры)
C_GRID = "#D8D8D8"
C_TEXT = "#222222"

# ------------------------------------------------------------------
# Рисунок 1 — динамика запусков наноспутников (данные Kulu, IAC 2024)
# ------------------------------------------------------------------
years = list(range(2013, 2025))
annual = [88, 142, 129, 86, 297, 244, 188, 162, 329, 334, 390, 188]
cum = [225, 367, 496, 582, 879, 1123, 1311, 1473, 1802, 2136, 2526, 2714]
assert cum[0] == annual[0] + 137, "контроль накопленной суммы (до 2013 г. — 137)"
for i in range(1, len(years)):
    assert cum[i] == cum[i - 1] + annual[i], f"нарушение кумулятивы в {years[i]}"

fig, ax = plt.subplots(figsize=(10.0, 5.4), constrained_layout=True)
labels = [str(y) for y in years]
labels[-1] = "2024*"
bars = ax.bar(labels, annual, color=C_BAR, width=0.62, edgecolor="white",
              label="Годовые запуски, шт.")
for b, v in zip(bars, annual):
    ax.text(b.get_x() + b.get_width() / 2, b.get_height() + 8, str(v),
            ha="center", va="bottom", fontsize=10, color=C_TEXT)
ax.set_ylabel("Запущено за год, шт.", fontsize=12, color=C_TEXT)
ax.set_ylim(0, 470)
ax.spines[["top", "right"]].set_visible(False)
ax.grid(axis="y", alpha=0.4, color=C_GRID, linewidth=0.8)
ax.tick_params(labelsize=11)

ax2 = ax.twinx()
ax2.plot(labels, cum, color=C_LINE, marker="o", markersize=4.5, linewidth=2.2,
         label="Накопленное число, шт.")
ax2.set_ylabel("Накоплено с 1998 г., шт.", fontsize=12, color=C_TEXT)
ax2.set_ylim(0, 3100)
ax2.spines[["top"]].set_visible(False)
ax2.tick_params(labelsize=11)

h1, l1 = ax.get_legend_handles_labels()
h2, l2 = ax2.get_legend_handles_labels()
ax.legend(h1 + h2, l1 + l2, loc="upper left", frameon=False, fontsize=11)
ax.text(0.995, -0.13, "* на 30.09.2024 (за 9 месяцев)",
        transform=ax.transAxes, ha="right", fontsize=9.5, color="#666666")
fig.savefig(f"{OUT}/fig1_launches.png", dpi=200, facecolor="white")
plt.close(fig)

# ------------------------------------------------------------------
# Рисунок 2 — слоистая архитектура бортового ПО кубсата
# ------------------------------------------------------------------
layers = [
    ("Прикладные задачи", "управление режимами, телеметрия HK, заряд батареи, ориентация, планирование сеансов", "#33475C"),
    ("Каркас бортового ПО", "NASA cFS, F Prime (F\u2032), KubOS: шина сообщений, командный диспетчер, таблицы параметров", "#3F5872"),
    ("Сетевые протоколы и шины", "CSP, AX.25, CCSDS Space Packet; I\u00b2C, CAN, UART, SPI", "#55738F"),
    ("Операционная система", "FreeRTOS, Zephyr, RTEMS, Linux: планировщик, очереди, синхронизация", "#6E8BA5"),
    ("Драйверы и аппаратная абстракция", "HAL/BSP, OSAL, PSP: регистры, прерывания, датчики, радиомодем", "#8AA3BA"),
    ("Бортовая аппаратура", "OBC, EPS, ADCS, COM-модуль, полезная нагрузка", "#A7BCCF"),
]
fig, ax = plt.subplots(figsize=(10.0, 6.6), constrained_layout=True)
ax.set_xlim(0, 10)
ax.set_ylim(0, 10)
ax.axis("off")

n = len(layers)
h = 1.22
gap = 0.24
top = 9.6
for i, (title, sub, color) in enumerate(layers):
    y = top - i * (h + gap) - h
    box = FancyBboxPatch((0.35, y), 6.9, h,
                         boxstyle="round,pad=0.06,rounding_size=0.12",
                         linewidth=1.1, edgecolor="#2E3B4E", facecolor=color)
    ax.add_patch(box)
    ax.text(0.62, y + h * 0.63, title, fontsize=13.5, fontweight="bold",
            color="white", va="center", ha="left")
    ax.text(0.62, y + h * 0.24, sub, fontsize=10, color="#EAF0F5",
            va="center", ha="left")

# боковая панель — наземный сегмент
gx, gw = 7.7, 2.0
gy, gh = top - 3 * (h + gap) - h, 3 * (h + gap) + h - gap
ground = FancyBboxPatch((gx, gy), gw, gh,
                        boxstyle="round,pad=0.06,rounding_size=0.12",
                        linewidth=1.1, edgecolor="#6B5F3F", facecolor="#F3EFE6")
ax.add_patch(ground)
ax.text(gx + gw / 2, gy + gh - 0.52, "НАЗЕМНЫЙ\nСЕГМЕНТ", fontsize=11.5,
        fontweight="bold", color="#4A4230", ha="center", va="center")
ax.text(gx + gw / 2, gy + gh / 2 - 0.42,
        "НКУ, планирование\nполётных операций,\nприём телеметрии,\nпередача команд,\nфайловый обмен",
        fontsize=9.5, color="#4A4230", ha="center", va="center")

# стрелка «радиолиния»
arrow = FancyArrowPatch((gx, gy + gh / 2 + 1.3), (7.28, gy + gh / 2 + 1.3),
                        arrowstyle="<|-|>", mutation_scale=16,
                        linewidth=1.6, color="#6B5F3F")
ax.add_patch(arrow)
ax.text((gx + 7.28) / 2, gy + gh / 2 + 1.62, "радиолиния\nCOM",
        fontsize=9, color="#4A4230", ha="center", va="bottom")

fig.savefig(f"{OUT}/fig2_architecture.png", dpi=200, facecolor="white")
plt.close(fig)

# ------------------------------------------------------------------
# Рисунок 3 — сравнительный профиль фреймворков (радиальная диаграмма)
# ------------------------------------------------------------------
criteria = ["Открытость\nкода", "Документация", "Полётный\nопыт",
            "Инструментальная\nподдержка", "Простота\nвхода", "Масштаби-\nруемость"]
series = {
    "NASA cFS":    [5, 4, 5, 4, 2, 5],
    "F Prime (F\u2032)": [5, 5, 4, 5, 3, 4],
    "KubOS":       [5, 3, 2, 3, 4, 3],
}
colors = ["#55738F", "#8B7E5A", "#A5707C"]

N = len(criteria)
angles = np.linspace(0, 2 * np.pi, N, endpoint=False).tolist()
angles += angles[:1]

fig, ax = plt.subplots(figsize=(8, 8), subplot_kw=dict(polar=True),
                       constrained_layout=True)
fig.get_layout_engine().set(w_pad=0.28, h_pad=0.28)
for (name, vals), color in zip(series.items(), colors):
    v = vals + vals[:1]
    ax.plot(angles, v, linewidth=2.2, label=name, color=color, marker="o",
            markersize=4.5)
    ax.fill(angles, v, alpha=0.13, color=color)

ax.set_xticks(angles[:-1])
ax.set_xticklabels(criteria, fontsize=12, color=C_TEXT)
ax.set_ylim(0, 5)
ax.set_yticks([1, 2, 3, 4, 5])
ax.set_yticklabels(["1", "2", "3", "4", "5"], fontsize=9.5, color="#888888")
ax.grid(color=C_GRID, linewidth=0.8)
ax.spines["polar"].set_color("#BBBBBB")
ax.legend(loc="upper center", bbox_to_anchor=(0.5, -0.04), ncol=3,
          frameon=False, fontsize=12)
fig.savefig(f"{OUT}/fig3_radar.png", dpi=200, facecolor="white")
plt.close(fig)

print("OK: рисунки созданы")
