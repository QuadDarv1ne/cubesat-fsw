"use client";

import { useState } from "react";
import {
  Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { YEARLY_LAUNCHES, CUMULATIVE } from "@/lib/article-data";

type Mode = "yearly" | "cumulative";

const GRID = "#1C3244";
const MUTED = "#8CA3B8";

function DarkTooltip({ active, payload, label }: {
  active?: boolean; payload?: Array<{ value?: number; name?: string }>; label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-[#1C3244] bg-[#0B1626] px-3 py-2 font-mono text-xs text-[#E6EEF5] shadow-lg">
      <div className="text-[#37DCF2]">{label}</div>
      <div>{payload[0].name}: {payload[0].value}</div>
    </div>
  );
}

export function LaunchChart() {
  const [mode, setMode] = useState<Mode>("yearly");
  const data = mode === "yearly"
    ? YEARLY_LAUNCHES.map((d) => ({ year: String(d.year), value: d.launched }))
    : CUMULATIVE.map((d) => ({ year: String(d.year), value: d.total }));
  const max = Math.max(...data.map((d) => d.value));

  return (
    <div className="w-full">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-1 rounded-md border border-[#1C3244] bg-[#0B1626] p-1">
          {([["yearly", "По годам"], ["cumulative", "Накопленно"]] as const).map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded px-3 py-1.5 font-mono text-xs transition-colors ${
                mode === m ? "bg-[#12354a] text-[#37DCF2]" : "text-[#8CA3B8] hover:text-[#E6EEF5]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="hidden font-mono text-xs text-[#8CA3B8] sm:block">
          наведите курсор на столбец
        </div>
      </div>
      <div className="h-[340px] w-full sm:h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
            <CartesianGrid stroke={GRID} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="year" tick={{ fill: MUTED, fontSize: 11 }} tickLine={false} axisLine={{ stroke: GRID }} />
            <YAxis domain={[0, Math.ceil(max * 1.15)]} tick={{ fill: MUTED, fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip content={<DarkTooltip />} cursor={{ fill: "rgba(55,220,242,0.06)" }} />
            <Bar
              dataKey="value"
              name={mode === "yearly" ? "Запущено" : "Накопленно"}
              radius={[3, 3, 0, 0]}
              maxBarSize={44}
            >
              {data.map((d, i) => (
                <Cell
                  key={d.year}
                  fill={mode === "yearly" && i === data.length - 1 ? "#E8593F" : "#38BDF8"}
                  fillOpacity={mode === "yearly" && i === data.length - 1 ? 0.95 : 0.75}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
