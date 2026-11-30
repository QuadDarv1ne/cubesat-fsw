"use client";

import { useMemo, useState } from "react";
import { FlaskConical, RotateCcw, Target, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LabHeader } from "./lab-utils";

/* Значения — по libcsp 2.1 (include/csp/csp_types.h) */

const PRIOS = [
  { v: 0, name: "CRITICAL" },
  { v: 1, name: "HIGH" },
  { v: 2, name: "NORM" },
  { v: 3, name: "LOW" },
] as const;

const NODES: Record<number, string> = { 1: "OBC", 2: "EPS", 3: "ADCS", 4: "COM" };

const PORTS: Record<number, string> = {
  0: "CSP_CMP",
  1: "CSP_PING",
  2: "CSP_PS",
  3: "CSP_MEMFREE",
  4: "CSP_REBOOT",
  5: "CSP_BUF_FREE",
  6: "CSP_UPTIME",
  10: "EPS_TLM (курс)",
  20: "CMD (курс)",
};

const FLAGS = [
  { bit: 0x10, name: "FFRAG", desc: "фрагментация" },
  { bit: 0x08, name: "FHMAC", desc: "аутентификация HMAC" },
  { bit: 0x02, name: "FRDP", desc: "надёжная доставка RDP" },
  { bit: 0x01, name: "FCRC32", desc: "контрольная сумма CRC32" },
];

const FIELDS = [
  { key: "prio", label: "Priority", bits: "31–30", color: "#E8593F" },
  { key: "src", label: "Source", bits: "29–25", color: "#E8A15C" },
  { key: "dst", label: "Destination", bits: "24–20", color: "#37DCF2" },
  { key: "dport", label: "Dport", bits: "19–14", color: "#34D399" },
  { key: "sport", label: "Sport", bits: "13–8", color: "#A78BFA" },
  { key: "flags", label: "Flags", bits: "7–0", color: "#8CA3B8" },
] as const;

type Fields = { prio: number; src: number; dst: number; dport: number; sport: number; flags: number };

const PRESET_TLM: Fields = { prio: 2, src: 2, dst: 1, dport: 10, sport: 10, flags: 0 };
const PRESET_CMD: Fields = { prio: 1, src: 1, dst: 4, dport: 20, sport: 20, flags: 0x03 };
const PRESET_PING: Fields = { prio: 2, src: 1, dst: 2, dport: 1, sport: 1, flags: 0 };

/* Задание: EPS (2) → OBC (1), порт телеметрии 10, приоритет NORM, флаг CRC32 */
const CHALLENGE: Fields = { prio: 2, src: 2, dst: 1, dport: 10, sport: 10, flags: 0x01 };

function toHeader(f: Fields): number {
  return (
    ((f.prio & 0x3) << 30) |
    ((f.src & 0x1f) << 25) |
    ((f.dst & 0x1f) << 20) |
    ((f.dport & 0x3f) << 14) |
    ((f.sport & 0x3f) << 8) |
    (f.flags & 0xff)
  ) >>> 0;
}

const hexU8 = (v: number) => v.toString(16).toUpperCase().padStart(2, "0");

function fieldOfBit(bit: number): string {
  if (bit >= 30) return "prio";
  if (bit >= 25) return "src";
  if (bit >= 20) return "dst";
  if (bit >= 14) return "dport";
  if (bit >= 8) return "sport";
  return "flags";
}

function numField(
  label: string,
  value: number,
  max: number,
  names: Record<number, string> | null,
  onChange: (v: number) => void,
) {
  const name = names?.[value];
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="number"
          min={0}
          max={max}
          value={value}
          onChange={(e) => {
            const v = Number(e.target.value);
            onChange(Number.isNaN(v) ? 0 : Math.max(0, Math.min(max, Math.round(v))));
          }}
          className="w-20 rounded-md border border-[#1C3244] bg-[#050A14] px-2.5 py-2 font-mono text-sm text-[#B9CBD9] outline-none transition-colors focus:border-[#2C5D74]"
        />
        {name ? <span className="font-mono text-[11px] text-[#37DCF2]">{name}</span> : null}
      </div>
    </label>
  );
}

/** Лаборатория: конструктор 32-битного заголовка CSP (урок 4-1) */
export function LabCsp() {
  const [f, setF] = useState<Fields>(PRESET_TLM);

  const header = useMemo(() => toHeader(f), [f]);
  const bytes = [0, 1, 2, 3].map((i) => (header >>> (24 - 8 * i)) & 0xff);
  const bytesStr = bytes.map(hexU8).join(" ");
  const solved =
    f.prio === CHALLENGE.prio && f.src === CHALLENGE.src && f.dst === CHALLENGE.dst &&
    f.dport === CHALLENGE.dport && f.sport === CHALLENGE.sport && f.flags === CHALLENGE.flags;
  const activeFlags = FLAGS.filter((x) => (f.flags & x.bit) !== 0);
  const prioName = PRIOS.find((p) => p.v === f.prio)?.name ?? "?";

  const bit = (i: number) => (header >>> i) & 1;

  return (
    <div className="overflow-hidden rounded-lg border border-[#1C3244] bg-[#0B1626]">
      <LabHeader
        title="Лаборатория: конструктор заголовка CSP"
        note="Соберите 32-битный заголовок из полей — байты и биты пересчитываются на лету. Значения флагов и портов соответствуют libcsp 2.1."
      />

      <div className="space-y-5 p-4 sm:p-5">
        {/* поля */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">Priority (0–3)</span>
            <div className="flex flex-wrap gap-1">
              {PRIOS.map((p) => (
                <button
                  key={p.v}
                  type="button"
                  onClick={() => setF({ ...f, prio: p.v })}
                  className={`rounded border px-2 py-1.5 font-mono text-[10px] transition-colors ${
                    f.prio === p.v
                      ? "border-[#E8593F]/60 bg-[#170D0C] text-[#E8593F]"
                      : "border-[#1C3244] bg-[#050A14] text-[#5B7085] hover:text-[#8CA3B8]"
                  }`}
                >
                  {p.v}·{p.name}
                </button>
              ))}
            </div>
          </div>
          {numField("Source (0–31)", f.src, 31, NODES, (v) => setF({ ...f, src: v }))}
          {numField("Destination (0–31)", f.dst, 31, NODES, (v) => setF({ ...f, dst: v }))}
          {numField("Dport (0–63)", f.dport, 63, PORTS, (v) => setF({ ...f, dport: v }))}
          {numField("Sport (0–63)", f.sport, 63, PORTS, (v) => setF({ ...f, sport: v }))}
          <div>
            <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">Flags (биты 7–0)</span>
            <div className="flex flex-wrap gap-1">
              {FLAGS.map((x) => {
                const on = (f.flags & x.bit) !== 0;
                return (
                  <button
                    key={x.name}
                    type="button"
                    title={x.desc}
                    onClick={() => setF({ ...f, flags: f.flags ^ x.bit })}
                    className={`rounded border px-2 py-1.5 font-mono text-[10px] transition-colors ${
                      on
                        ? "border-[#8CA3B8]/50 bg-[#0E1F30] text-[#E6EEF5]"
                        : "border-[#1C3244] bg-[#050A14] text-[#5B7085] hover:text-[#8CA3B8]"
                    }`}
                  >
                    {x.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* карта битов */}
        <div className="flex flex-wrap gap-2">
          {[0, 1, 2, 3].map((byteIdx) => {
            const cells: number[] = [];
            for (let k = 0; k < 8; k++) cells.push(31 - byteIdx * 8 - k);
            return (
              <div key={byteIdx} className="rounded-md border border-[#1C3244] bg-[#050A14] p-2">
                <div className="mb-1.5 text-center font-mono text-[9px] uppercase tracking-wide text-[#5B7085]">
                  байт {byteIdx} {byteIdx === 0 ? "· MSB" : byteIdx === 3 ? "· LSB" : ""}
                </div>
                <div className="flex gap-0.5">
                  {cells.map((b) => {
                    const fk = fieldOfBit(b);
                    const color = FIELDS.find((x) => x.key === fk)!.color;
                    return (
                      <span
                        key={b}
                        title={`бит ${b} · ${FIELDS.find((x) => x.key === fk)!.label}`}
                        className="flex h-6 w-6 items-center justify-center rounded-sm border font-mono text-[11px]"
                        style={{ borderColor: `${color}55`, color, background: bit(b) ? `${color}22` : "transparent" }}
                      >
                        {bit(b)}
                      </span>
                    );
                  })}
                </div>
                <div className="mt-1.5 text-center font-mono text-xs font-semibold text-[#B9CBD9]">{hexU8(bytes[byteIdx])}</div>
              </div>
            );
          })}
        </div>

        {/* результат */}
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-md border border-[#1C3244] bg-[#050A14] p-3">
            <div className="font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">Заголовок (hex)</div>
            <div className="mt-1 font-mono text-lg font-semibold text-[#37DCF2]">{bytesStr}</div>
          </div>
          <div className="rounded-md border border-[#1C3244] bg-[#050A14] p-3">
            <div className="font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">Как uint32</div>
            <div className="mt-1 font-mono text-lg font-semibold text-[#E6EEF5]">
              0x{header.toString(16).toUpperCase().padStart(8, "0")}
            </div>
          </div>
          <div className="rounded-md border border-[#1C3244] bg-[#050A14] p-3">
            <div className="font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">Читается как</div>
            <div className="mt-1 font-mono text-[13px] leading-snug text-[#B9CBD9]">
              {prioName} · {NODES[f.src] ?? "?"}({f.src}) → {NODES[f.dst] ?? "?"}({f.dst}) · порты {f.sport}→{f.dport} ·{" "}
              {activeFlags.length ? activeFlags.map((x) => x.name).join(" | ") : "без флагов"}
            </div>
          </div>
        </div>

        {/* пресеты */}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setF(PRESET_TLM)}
            className="border-[#1C3244] bg-[#0B1626] text-[#8CA3B8] hover:border-[#2C5D74] hover:text-[#E6EEF5]">
            Телеметрия EPS → OBC
          </Button>
          <Button variant="outline" size="sm" onClick={() => setF(PRESET_CMD)}
            className="border-[#1C3244] bg-[#0B1626] text-[#8CA3B8] hover:border-[#2C5D74] hover:text-[#E6EEF5]">
            Команда OBC → COM (RDP+CRC32)
          </Button>
          <Button variant="outline" size="sm" onClick={() => setF(PRESET_PING)}
            className="border-[#1C3244] bg-[#0B1626] text-[#8CA3B8] hover:border-[#2C5D74] hover:text-[#E6EEF5]">
            csp_ping OBC → EPS
          </Button>
          <Button variant="outline" size="sm" onClick={() => setF(PRESET_TLM)}
            className="border-[#1C3244] bg-[#0B1626] text-[#5B7085] hover:text-[#8CA3B8]">
            <RotateCcw className="h-3.5 w-3.5" /> Сброс
          </Button>
        </div>

        {/* задание */}
        <div className={`rounded-md border p-3.5 transition-colors ${solved ? "border-[#34D399]/50 bg-[#04110B]" : "border-[#2C5D74] bg-[#0E1F30]"}`}>
          <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wide text-[#37DCF2]">
            {solved ? <CheckCircle2 className="h-4 w-4 text-[#34D399]" /> : <Target className="h-4 w-4" />}
            Мини-задание
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#B9CBD9]">
            EPS (адрес 2) отправляет кадр телеметрии (порт 10) на OBC (адрес 1): приоритет нормальный,
            включён контроль CRC32, исходный порт — 10. Соберите этот заголовок: цель —{" "}
            <span className="font-mono text-[#E6EEF5]">84 12 8A 01</span>.
          </p>
          {solved ? (
            <div className="mt-2.5 rounded border border-[#34D399]/40 bg-[#0B1626] px-3 py-2 font-mono text-xs text-[#34D399]">
              Верно! 10·00010·00001·001010·001010·00000001 — флаг FCRC32 занимает младший бит.
            </div>
          ) : null}
        </div>

        <p className="flex items-start gap-2 text-xs leading-relaxed text-[#5B7085]">
          <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Цвет бита показывает, какому полю он принадлежит: приоритет — красный, SRC — оранжевый, DST — голубой,
          DPORT — зелёный, SPORT — фиолетовый, флаги — серый. Сверьте разложение с таблицей урока: у каждого поля
          строго свои биты, «перетекание» значения между полями невозможно — старшие биты просто отбрасываются маской.
        </p>
      </div>
    </div>
  );
}
