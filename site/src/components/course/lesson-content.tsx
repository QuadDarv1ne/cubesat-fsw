"use client";

import type { ReactNode } from "react";
import type { Block } from "@/lib/course/types";
import { CodeBlock } from "@/components/mission/code-block";
import { LaunchChart } from "@/components/mission/launch-chart";
import { ArchDiagram } from "@/components/mission/arch-diagram";
import { PlatformRadar, PlatformLegend } from "@/components/mission/platform-radar";
import { KEY_STATS, PLATFORMS, SUBSYSTEMS } from "@/lib/article-data";
import { LabCrc } from "./lab-crc";
import { LabFsm } from "./lab-fsm";
import { LabBeacon } from "./lab-beacon";
import { LabCsp } from "./lab-csp";

/** Мини-разметка: **жирный** и `код` внутри абзацев */
export function renderInline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) {
      parts.push(
        <strong key={k++} className="font-semibold text-[#E6EEF5]">
          {tok.slice(2, -2)}
        </strong>,
      );
    } else {
      parts.push(
        <code key={k++} className="rounded bg-[#0E1F30] px-1.5 py-0.5 font-mono text-[0.85em] text-[#37DCF2]">
          {tok.slice(1, -1)}
        </code>,
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

const CALLOUT_STYLES = {
  info: { border: "border-[#2C5D74]", bg: "bg-[#0B1626]", title: "text-[#37DCF2]", icon: "ℹ" },
  warn: { border: "border-[#E8A15C]/40", bg: "bg-[#181209]", title: "text-[#E8A15C]", icon: "▲" },
  key: { border: "border-[#E8593F]/40", bg: "bg-[#170D0C]", title: "text-[#E8593F]", icon: "★" },
} as const;

function Callout({ tone, title, text }: { tone: "info" | "warn" | "key"; title: string; text: string }) {
  const s = CALLOUT_STYLES[tone];
  return (
    <div className={`rounded-lg border ${s.border} ${s.bg} p-4 sm:p-5`}>
      <div className={`flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wide ${s.title}`}>
        <span>{s.icon}</span>
        {title}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-[#B9CBD9]">{renderInline(text)}</p>
    </div>
  );
}

function DataTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#1C3244] bg-[#0B1626]">
      <table className="w-full min-w-[540px] text-left text-sm">
        <thead>
          <tr className="border-b border-[#1C3244]">
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wide text-[#37DCF2]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-[#12202E] last:border-0">
              {row.map((cell, j) => (
                <td key={j} className={`px-4 py-2.5 align-top leading-snug ${j === 0 ? "font-medium text-[#E6EEF5]" : "text-[#B9CBD9]"}`}>
                  {renderInline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatsGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {KEY_STATS.map((s) => (
        <div key={s.label} className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-4">
          <div className="font-mono text-lg font-semibold text-[#37DCF2] sm:text-xl">{s.value}</div>
          <div className="mt-1 text-xs leading-snug text-[#8CA3B8]">{s.label}</div>
          <div className="mt-2 font-mono text-[10px] text-[#5B7085]">{s.source}</div>
        </div>
      ))}
    </div>
  );
}

function SubsystemsGrid() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {SUBSYSTEMS.map((s) => (
        <div key={s.code} className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-4">
          <div className="font-mono text-sm font-semibold text-[#37DCF2]">{s.code}</div>
          <div className="mt-1 text-xs font-medium text-[#E6EEF5]">{s.name}</div>
          <div className="mt-2 text-xs leading-snug text-[#8CA3B8]">{s.tasks}</div>
          <div className="mt-2 border-t border-[#1C3244] pt-2 font-mono text-[10px] leading-snug text-[#5B7085]">{s.io}</div>
        </div>
      ))}
    </div>
  );
}

function PlatformsList() {
  return (
    <div className="space-y-3">
      {PLATFORMS.map((p) => (
        <div key={p.name} className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: p.color }} />
            <span className="font-mono text-sm font-semibold text-[#E6EEF5]">{p.name}</span>
            <span className="text-xs text-[#8CA3B8]">{p.vendor}</span>
            <span className="ml-auto rounded border border-[#1C3244] px-2 py-0.5 font-mono text-[10px] text-[#5B7085]">{p.license}</span>
          </div>
          <div className="mt-2 text-xs leading-relaxed text-[#8CA3B8]">
            Язык: <span className="text-[#B9CBD9]">{p.lang}</span> · Полётная история: <span className="text-[#B9CBD9]">{p.heritage}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function LessonBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((b, i) => {
        switch (b.kind) {
          case "p":
            return (
              <p key={i} className="max-w-3xl text-sm leading-relaxed text-[#B9CBD9] sm:text-[15px]">
                {renderInline(b.text)}
              </p>
            );
          case "h":
            return (
              <h3 key={i} className="pt-2 text-lg font-semibold text-[#E6EEF5]">
                {b.text}
              </h3>
            );
          case "list":
            return (
              <ul key={i} className="max-w-3xl space-y-2.5">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-3 text-sm leading-relaxed text-[#B9CBD9]">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-[#37DCF2]" />
                    <span>{renderInline(it)}</span>
                  </li>
                ))}
              </ul>
            );
          case "numlist":
            return (
              <ol key={i} className="max-w-3xl space-y-2.5">
                {b.items.map((it, j) => (
                  <li key={j} className="flex gap-3 text-sm leading-relaxed text-[#B9CBD9]">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#2C5D74] bg-[#0B1626] font-mono text-[10px] text-[#37DCF2]">
                      {j + 1}
                    </span>
                    <span>{renderInline(it)}</span>
                  </li>
                ))}
              </ol>
            );
          case "code":
            return <CodeBlock key={i} code={b.code} caption={b.caption} lang={b.lang} />;
          case "callout":
            return <Callout key={i} tone={b.tone} title={b.title} text={b.text} />;
          case "table":
            return <DataTable key={i} head={b.head} rows={b.rows} />;
          case "stats":
            return <StatsGrid key={i} />;
          case "launch-chart":
            return (
              <div key={i} className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-4 sm:p-6">
                <LaunchChart />
              </div>
            );
          case "arch":
            return (
              <div key={i} className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-4 sm:p-6">
                <ArchDiagram />
              </div>
            );
          case "subsystems":
            return <SubsystemsGrid key={i} />;
          case "radar":
            return (
              <div key={i} className="rounded-lg border border-[#1C3244] bg-[#0B1626] p-4 sm:p-6">
                <PlatformRadar />
                <div className="mt-2">
                  <PlatformLegend />
                </div>
              </div>
            );
          case "platforms":
            return <PlatformsList key={i} />;
          case "fsm-lab":
            return <LabFsm key={i} />;
          case "crc-lab":
            return <LabCrc key={i} />;
          case "beacon-lab":
            return <LabBeacon key={i} />;
          case "csp-lab":
            return <LabCsp key={i} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
