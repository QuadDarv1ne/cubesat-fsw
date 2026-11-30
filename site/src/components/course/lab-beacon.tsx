"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, Satellite } from "lucide-react";
import { crc16ccitt, parseHex, LabHeader } from "./lab-utils";

// Бикон 'ПРИЗМА-1' (22 байта): формат из модуля 8
const GOOD = "50 52 5A 31 81 5F 07 00 1B 10 AF 00 56 01 01 00 03 00 00 00 76 7F";
const BAD = "50 52 5A 31 81 5F 07 00 13 10 AF 00 56 01 01 00 03 00 00 00 76 7F";

const MODE_NAMES = ["SAFE", "NOMINAL", "SCIENCE"] as const;
const FLAG_BITS = [
  { bit: 0, label: "IWDG RESET — сброс по сторожевому таймеру" },
  { bit: 1, label: "EPS UVLO — защита батареи от глубокого разряда" },
  { bit: 2, label: "ADCS FAIL — отказ контура ориентации" },
];

// цвета байтов по полям формата
const FIELD_SPANS: { name: string; offset: number; len: number; color: string }[] = [
  { name: "MAGIC", offset: 0, len: 4, color: "#37DCF2" },
  { name: "UPTIME", offset: 4, len: 4, color: "#6BA3FF" },
  { name: "VBATT", offset: 8, len: 2, color: "#34D399" },
  { name: "T_BATT", offset: 10, len: 2, color: "#E8A15C" },
  { name: "T_OBC", offset: 12, len: 2, color: "#E8734C" },
  { name: "MODE", offset: 14, len: 1, color: "#A78BFA" },
  { name: "FLAGS", offset: 15, len: 1, color: "#E8593F" },
  { name: "RESETS", offset: 16, len: 4, color: "#2DD4BF" },
  { name: "CRC16", offset: 20, len: 2, color: "#B9CBD9" },
];

function humanUptime(s: number): string {
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return d > 0 ? `${d} сут ${h} ч ${m} мин` : h > 0 ? `${h} ч ${m} мин` : `${m} мин ${s % 60} с`;
}

function le(bytes: Uint8Array, offset: number, len: number, signed = false): number {
  let v = 0;
  for (let i = len - 1; i >= 0; i--) v = v * 256 + bytes[offset + i];
  if (signed && v >= 1 << (len * 8 - 1)) v -= 1 << (len * 8);
  return v;
}

interface Decoded {
  ok: boolean;
  lengthOk: boolean;
  magicOk: boolean;
  crcOk: boolean;
  crcGot: number;
  crcCalc: number;
  fields: { label: string; value: string; note?: string }[];
}

function decode(bytes: Uint8Array): Decoded | null {
  if (bytes.length !== 22) return null;
  const magicOk = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) === "PRZ1";
  const uptime = le(bytes, 4, 4);
  const vbatt = le(bytes, 8, 2);
  const tBatt = le(bytes, 10, 2, true);
  const tObc = le(bytes, 12, 2, true);
  const mode = bytes[14];
  const flags = bytes[15];
  const resets = le(bytes, 16, 4);
  const crcGot = (bytes[20] << 8) | bytes[21];
  const crcCalc = crc16ccitt(bytes.slice(0, 20));

  const flagNotes = flags === 0
    ? "аварийных флагов нет"
    : FLAG_BITS.filter((f) => flags & (1 << f.bit)).map((f) => f.label.split(" — ")[0]).join(", ");

  const fields: { label: string; value: string; note?: string }[] = [
    { label: "UPTIME", value: `${uptime} с`, note: humanUptime(uptime) },
    { label: "VBATT", value: `${(vbatt / 1000).toFixed(3)} В`, note: `${vbatt} мВ` },
    { label: "T_BATT", value: `${(tBatt / 10).toFixed(1)} °C`, note: `сырое: ${tBatt}` },
    { label: "T_OBC", value: `${(tObc / 10).toFixed(1)} °C`, note: `сырое: ${tObc}` },
    { label: "MODE", value: MODE_NAMES[mode] ?? `?? (${mode})`, note: mode === 0 ? "минимальное потребление" : mode === 1 ? "штатный режим" : "полезная нагрузка" },
    { label: "FLAGS", value: `0x${flags.toString(16).toUpperCase().padStart(2, "0")}`, note: flagNotes },
    { label: "RESETS", value: String(resets), note: resets > 10 ? "много — похоже на цикл перезагрузок" : "в норме" },
  ];

  return {
    ok: magicOk && crcGot === crcCalc,
    lengthOk: true,
    magicOk,
    crcOk: crcGot === crcCalc,
    crcGot,
    crcCalc,
    fields,
  };
}

/** Лаборатория: декодер бикона 'ПРИЗМА-1' (модули 7–8) */
export function LabBeacon() {
  const [input, setInput] = useState(GOOD);
  const parsed = useMemo(() => parseHex(input), [input]);
  const decoded = parsed.error === null ? decode(parsed.bytes) : null;

  return (
    <div className="overflow-hidden rounded-lg border border-[#1C3244] bg-[#0B1626]">
      <LabHeader
        title="Лаборатория: декодер бикона"
        note="Бикон учебного кубсата 'ПРИЗМА-1': 22 байта, поля little-endian, CRC-16/CCITT-FALSE (big-endian) в конце. Правьте hex — декодер пересчитывает всё на лету."
      />

      <div className="space-y-4 p-4 sm:p-5">
        <label className="block">
          <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">
            Перехваченный бикон (hex)
          </span>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            rows={2}
            className="w-full resize-y rounded-md border border-[#1C3244] bg-[#050A14] px-3 py-2.5 font-mono text-sm leading-relaxed text-[#B9CBD9] outline-none transition-colors focus:border-[#2C5D74]"
            placeholder="50 52 5A 31 ..."
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setInput(GOOD)}
            className="rounded border border-[#1C3244] bg-[#0B1626] px-3 py-1.5 font-mono text-xs text-[#8CA3B8] transition-colors hover:border-[#2C5D74] hover:text-[#E6EEF5]"
          >
            Штатный бикон
          </button>
          <button
            onClick={() => setInput(BAD)}
            className="rounded border border-[#E8A15C]/40 bg-[#181209] px-3 py-1.5 font-mono text-xs text-[#E8A15C] transition-colors hover:bg-[#241A0C]"
          >
            Кадр с искажением
          </button>
        </div>

        {parsed.error ? (
          <div className="rounded-md border border-[#E8593F]/40 bg-[#170D0C] px-3 py-2 font-mono text-xs text-[#E8593F]">
            {parsed.error}
          </div>
        ) : parsed.bytes.length === 0 ? (
          <div className="rounded-md border border-dashed border-[#1C3244] px-3 py-4 text-center font-mono text-xs text-[#5B7085]">
            Введите байты бикона
          </div>
        ) : parsed.bytes.length !== 22 ? (
          <div className="rounded-md border border-[#E8A15C]/40 bg-[#181209] px-3 py-2 font-mono text-xs text-[#E8A15C]">
            Ожидалось 22 байта, получено {parsed.bytes.length} — такой кадр декодеру отдавать нельзя
          </div>
        ) : (
          <>
            {/* карта байтов по полям */}
            <div>
              <div className="mb-2 font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">Карта кадра</div>
              <div className="flex flex-wrap gap-1">
                {Array.from(parsed.bytes).map((b, i) => {
                  const span = FIELD_SPANS.find((s) => i >= s.offset && i < s.offset + s.len);
                  const bad = decoded && !decoded.crcOk && span?.name === "CRC16";
                  return (
                    <span
                      key={i}
                      title={span ? `${span.name} [${i}]` : `[${i}]`}
                      className={`flex h-8 w-8 items-center justify-center rounded border font-mono text-[11px] font-semibold ${bad ? "border-[#E8593F] text-[#E8593F] line-through" : "border-[#1C3244] text-[#B9CBD9]"}`}
                      style={span && !bad ? { borderColor: `${span.color}55`, color: span.color } : undefined}
                    >
                      {b.toString(16).toUpperCase().padStart(2, "0")}
                    </span>
                  );
                })}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                {FIELD_SPANS.map((s) => (
                  <span key={s.name} className="flex items-center gap-1.5 font-mono text-[10px] text-[#5B7085]">
                    <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: s.color }} />
                    {s.name}
                  </span>
                ))}
              </div>
            </div>

            {/* статусы */}
            <div className="flex flex-wrap gap-2">
              <span className={`flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[11px] ${decoded?.magicOk ? "border-[#34D399]/40 bg-[#0B1616] text-[#34D399]" : "border-[#E8593F]/40 bg-[#170D0C] text-[#E8593F]"}`}>
                {decoded?.magicOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                MAGIC {decoded?.magicOk ? "OK" : "FAIL"}
              </span>
              <span className={`flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[11px] ${decoded?.crcOk ? "border-[#34D399]/40 bg-[#0B1616] text-[#34D399]" : "border-[#E8593F]/40 bg-[#170D0C] text-[#E8593F]"}`}>
                {decoded?.crcOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                CRC {decoded?.crcOk ? "OK" : "FAIL"}
              </span>
              {decoded && !decoded.crcOk ? (
                <span className="rounded border border-[#1C3244] bg-[#050A14] px-2.5 py-1 font-mono text-[11px] text-[#8CA3B8]">
                  в кадре 0x{decoded.crcGot.toString(16).toUpperCase().padStart(4, "0")} · пересчёт 0x{decoded.crcCalc.toString(16).toUpperCase().padStart(4, "0")} → кадр отброшен
                </span>
              ) : null}
            </div>

            {/* декодированные поля */}
            {decoded?.crcOk ? (
              <div className="grid gap-2 sm:grid-cols-2">
                {decoded.fields.map((f) => (
                  <div key={f.label} className="rounded-md border border-[#1C3244] bg-[#050A14] p-3">
                    <div className="font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">{f.label}</div>
                    <div className="mt-0.5 font-mono text-base font-semibold text-[#37DCF2]">{f.value}</div>
                    {f.note ? <div className="mt-0.5 text-[11px] leading-snug text-[#8CA3B8]">{f.note}</div> : null}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-start gap-2.5 rounded-md border border-[#E8593F]/40 bg-[#170D0C] p-3.5">
                <Satellite className="mt-0.5 h-4 w-4 shrink-0 text-[#E8593F]" />
                <p className="text-xs leading-relaxed text-[#B9CBD9]">
                  CRC не совпал: полям верить нельзя — приёмник обязан отбросить кадр и ждать повторной передачи.
                  Правило декодера: битый кадр не роняет весь проход, просто не попадает в базу.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
