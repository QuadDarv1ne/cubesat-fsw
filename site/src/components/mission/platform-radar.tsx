"use client";

import { PLATFORMS, CRITERIA } from "@/lib/article-data";
import {
  PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer,
} from "recharts";

const DATA = CRITERIA.map((c, i) => {
  const row: Record<string, string | number> = { criterion: c };
  for (const p of PLATFORMS) row[p.name] = p.scores[i];
  return row;
});

export function PlatformRadar() {
  return (
    <div className="h-[380px] w-full sm:h-[440px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={DATA} outerRadius="72%">
          <PolarGrid stroke="#1C3244" />
          <PolarAngleAxis dataKey="criterion" tick={{ fill: "#8CA3B8", fontSize: 11 }} />
          <PolarRadiusAxis domain={[0, 2]} ticks={[0, 1, 2]} tick={{ fill: "#5B7085", fontSize: 10 }} tickFormatter={(v: number) => (v === 0 ? "нет" : v === 1 ? "частично" : "да")} />
          {PLATFORMS.map((p) => (
            <Radar
              key={p.name}
              name={p.name}
              dataKey={p.name}
              stroke={p.color}
              fill={p.color}
              fillOpacity={0.1}
              strokeWidth={1.8}
            />
          ))}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PlatformLegend() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
      {PLATFORMS.map((p) => (
        <div key={p.name} className="flex items-center gap-2 font-mono text-xs text-[#8CA3B8]">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: p.color }} />
          {p.name}
        </div>
      ))}
    </div>
  );
}
