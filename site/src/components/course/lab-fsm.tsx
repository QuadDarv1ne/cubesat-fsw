"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LabHeader } from "./lab-utils";

// Тот же автомат, что в задаче 7-1: пороги 35/85 на вход, 30/80 на выход
type Mode = "SAFE" | "NOMINAL" | "SCIENCE";

const MODES: { id: Mode; label: string; desc: string; color: string; border: string; bg: string }[] = [
  { id: "SAFE", label: "SAFE", desc: "только бикон и приём команд", color: "text-[#E8A15C]", border: "border-[#E8A15C]", bg: "bg-[#181209]" },
  { id: "NOMINAL", label: "NOMINAL", desc: "штатная телеметрия", color: "text-[#37DCF2]", border: "border-[#2C5D74]", bg: "bg-[#0B1626]" },
  { id: "SCIENCE", label: "SCIENCE", desc: "нагрузка на полной мощности", color: "text-[#34D399]", border: "border-[#34D399]/60]", bg: "bg-[#0B1616]" },
];

function nextMode(cur: Mode, soc: number): Mode {
  switch (cur) {
    case "SAFE":
      return soc >= 35 ? "NOMINAL" : "SAFE";
    case "NOMINAL":
      if (soc >= 85) return "SCIENCE";
      if (soc < 30) return "SAFE";
      return "NOMINAL";
    case "SCIENCE":
      return soc < 80 ? "NOMINAL" : "SCIENCE";
  }
}

/** Тот же автомат, но без гистерезиса: порог входа совпадает с порогом выхода (30) */
function nextModeFlat(cur: Mode, soc: number): Mode {
  switch (cur) {
    case "SAFE":
      return soc >= 30 ? "NOMINAL" : "SAFE";
    case "NOMINAL":
      if (soc >= 85) return "SCIENCE";
      if (soc < 30) return "SAFE";
      return "NOMINAL";
    case "SCIENCE":
      return soc < 80 ? "NOMINAL" : "SCIENCE";
  }
}

const TRACE_71 = [25, 40, 64, 88, 58, 31, 26];      // трассировка из задачи 7-1
const OSC = [31, 29.5, 31, 29.5, 31, 29.5, 31];      // колебание у порога из NOMINAL

interface HistoryItem { soc: number; from: Mode; to: Mode }

function countSwitches(start: Mode, seq: number[], step: (m: Mode, s: number) => Mode) {
  let m = start;
  let n = 0;
  for (const s of seq) {
    const next = step(m, s);
    if (next !== m) n++;
    m = next;
  }
  return n;
}

/** Лаборатория: симулятор автомата режимов питания (задача 7-1) */
export function LabFsm() {
  const [mode, setMode] = useState<Mode>("SAFE");
  const [soc, setSoc] = useState(25);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [compare, setCompare] = useState<{ with: number; without: number } | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const modeRef = useRef<Mode>("SAFE");

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  function setModeSafe(m: Mode) {
    modeRef.current = m;
    setMode(m);
  }

  function apply(socValue: number) {
    const cur = modeRef.current;
    const next = nextMode(cur, socValue);
    setModeSafe(next);
    setHistory((h) => [...h, { soc: socValue, from: cur, to: next }].slice(-14));
  }

  function runSequence(seq: number[], startMode: Mode, withCompare: boolean) {
    if (timer.current) clearInterval(timer.current);
    setModeSafe(startMode);
    setSoc(startMode === "NOMINAL" ? 31 : 25);
    setHistory([]);
    setCompare(null);
    let i = 0;
    timer.current = setInterval(() => {
      if (i >= seq.length) {
        if (timer.current) clearInterval(timer.current);
        if (withCompare) {
          setCompare({
            with: countSwitches(startMode, seq, nextMode),
            without: countSwitches(startMode, seq, nextModeFlat),
          });
        }
        return;
      }
      const s = seq[i++];
      setSoc(s);
      apply(s);
    }, 750);
  }

  function reset() {
    if (timer.current) clearInterval(timer.current);
    setModeSafe("SAFE");
    setSoc(25);
    setHistory([]);
    setCompare(null);
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[#1C3244] bg-[#0B1626]">
      <LabHeader
        title="Лаборатория: автомат режимов питания"
        note="Подавайте уровень заряда батареи и следите за переходами. Пороги — из задачи 7-1: вход в NOMINAL при 35 %, в SCIENCE при 85 %, выход — при 30 % и 80 %."
      />

      <div className="space-y-5 p-4 sm:p-5">
        {/* индикатор текущего режима */}
        <div className="grid grid-cols-3 gap-2">
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <div
                key={m.id}
                className={`rounded-md border p-3 text-center transition-all ${active ? `${m.border} ${m.bg} shadow-[0_0_12px_rgba(55,220,242,0.08)]` : "border-[#12202E] bg-[#050A14]"}`}
              >
                <div className={`font-mono text-sm font-bold ${active ? m.color : "text-[#3C5265]"}`}>{m.label}</div>
                <div className={`mt-1 hidden text-[10px] leading-tight sm:block ${active ? "text-[#8CA3B8]" : "text-[#2A3B4A]"}`}>
                  {m.desc}
                </div>
              </div>
            );
          })}
        </div>

        {/* слайдер + подача измерения */}
        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">SoC батареи</span>
            <span className="font-mono text-lg font-semibold text-[#37DCF2]">{soc.toFixed(1)} %</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={soc}
            onChange={(e) => setSoc(Number(e.target.value))}
            className="w-full accent-[#37DCF2]"
            aria-label="Уровень заряда батареи"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" onClick={() => apply(soc)} className="bg-[#12354a] text-[#37DCF2] hover:bg-[#1b4867]">
              <Activity className="h-3.5 w-3.5" /> Подать измерение
            </Button>
            <Button variant="outline" size="sm" onClick={() => runSequence(TRACE_71, "SAFE", false)}
              className="border-[#1C3244] bg-[#0B1626] text-[#8CA3B8] hover:border-[#2C5D74] hover:text-[#E6EEF5]">
              <Play className="h-3.5 w-3.5" /> Трассировка из задачи 7-1
            </Button>
            <Button variant="outline" size="sm" onClick={() => runSequence(OSC, "NOMINAL", true)}
              className="border-[#E8A15C]/40 bg-[#181209] text-[#E8A15C] hover:bg-[#241A0C]">
              <Play className="h-3.5 w-3.5" /> Колебание у порога
            </Button>
            <Button variant="outline" size="sm" onClick={reset}
              className="border-[#1C3244] bg-[#0B1626] text-[#5B7085] hover:text-[#8CA3B8]">
              <RotateCcw className="h-3.5 w-3.5" /> Сброс
            </Button>
          </div>
        </div>

        {/* сравнение с гистерезисом и без */}
        {compare ? (
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-md border border-[#34D399]/40 bg-[#0B1616] p-3">
              <div className="font-mono text-[10px] uppercase tracking-wide text-[#34D399]">С гистерезисом (пороги 30/35)</div>
              <div className="mt-1 font-mono text-lg font-semibold text-[#34D399]">{compare.with} переход(а)</div>
            </div>
            <div className="rounded-md border border-[#E8593F]/40 bg-[#170D0C] p-3">
              <div className="font-mono text-[10px] uppercase tracking-wide text-[#E8593F]">Без гистерезиса (порог 30)</div>
              <div className="mt-1 font-mono text-lg font-semibold text-[#E8593F]">{compare.without} переход(а)</div>
            </div>
          </div>
        ) : null}

        {/* журнал переходов */}
        <div>
          <div className="mb-2 font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">Журнал переходов</div>
          {history.length === 0 ? (
            <div className="rounded-md border border-dashed border-[#1C3244] px-3 py-4 text-center font-mono text-xs text-[#5B7085]">
              Подайте измерение, чтобы увидеть реакцию автомата
            </div>
          ) : (
            <div className="max-h-44 space-y-1 overflow-y-auto rounded-md border border-[#1C3244] bg-[#050A14] p-2.5 dark-scrollbar">
              {history.map((h, i) => {
                const changed = h.from !== h.to;
                return (
                  <div key={i} className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="w-12 shrink-0 text-right text-[#5B7085]">{h.soc.toFixed(1)} %</span>
                    <span className="text-[#3C5265]">→</span>
                    {changed ? (
                      <span className={h.to === "SAFE" ? "text-[#E8A15C]" : h.to === "SCIENCE" ? "text-[#34D399]" : "text-[#37DCF2]"}>
                        {h.from} ⟶ {h.to}
                      </span>
                    ) : (
                      <span className="text-[#3C5265]">остаёмся в {h.to}</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
