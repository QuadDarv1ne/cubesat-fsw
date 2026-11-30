"use client";

import { useMemo, useState } from "react";
import { FlaskConical, Zap, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { crc16ccitt, parseHex, hex, LabHeader } from "./lab-utils";

const PRESET_ASCII = "31 32 33 34 35 36 37 38 39"; // "123456789" -> 0x29B1
const PRESET_FRAME = "1A CF FC 1D 04 11 0A 00";   // кадр из задачи 7-2 -> 0x8F1C

/** Лаборатория: живой калькулятор CRC-16/CCITT-FALSE (задача 7-2) */
export function LabCrc() {
  const [input, setInput] = useState(PRESET_ASCII);

  const parsed = useMemo(() => parseHex(input), [input]);
  const crc = parsed.error === null ? crc16ccitt(parsed.bytes) : 0;
  const be = [(crc >> 8) & 0xff, crc & 0xff];

  function corruptBit() {
    if (parsed.error !== null || parsed.bytes.length === 0) return;
    // инвертируем один бит в последнем байте — как в шаге 4 разбора 7-2
    const arr = Uint8Array.from(parsed.bytes);
    arr[arr.length - 1] ^= 0x20;
    setInput(hex(arr));
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[#1C3244] bg-[#0B1626]">
      <LabHeader
        title="Лаборатория: калькулятор CRC-16"
        note="Введите байты кадра — контрольная сумма пересчитывается на лету. Проверьте эталоны из задачи 7-2 и посмотрите, как реагирует CRC на один испорченный бит."
      />

      <div className="space-y-4 p-4 sm:p-5">
        <label className="block">
          <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">
            Байты кадра (hex)
          </span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            className="w-full rounded-md border border-[#1C3244] bg-[#050A14] px-3 py-2.5 font-mono text-sm text-[#B9CBD9] outline-none transition-colors focus:border-[#2C5D74]"
            placeholder="например: 1A CF FC 1D 04 11 0A 00"
          />
        </label>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setInput(PRESET_ASCII)}
            className="border-[#1C3244] bg-[#0B1626] text-[#8CA3B8] hover:border-[#2C5D74] hover:text-[#E6EEF5]">
            '123456789' (ASCII)
          </Button>
          <Button variant="outline" size="sm" onClick={() => setInput(PRESET_FRAME)}
            className="border-[#1C3244] bg-[#0B1626] text-[#8CA3B8] hover:border-[#2C5D74] hover:text-[#E6EEF5]">
            Кадр из задачи 7-2
          </Button>
          <Button variant="outline" size="sm" onClick={corruptBit}
            className="border-[#E8A15C]/40 bg-[#181209] text-[#E8A15C] hover:bg-[#241A0C]">
            <Zap className="h-3.5 w-3.5" /> Испортить бит
          </Button>
          <Button variant="outline" size="sm" onClick={() => setInput(PRESET_ASCII)}
            className="border-[#1C3244] bg-[#0B1626] text-[#5B7085] hover:text-[#8CA3B8]">
            <RotateCcw className="h-3.5 w-3.5" /> Сброс
          </Button>
        </div>

        {parsed.error ? (
          <div className="rounded-md border border-[#E8593F]/40 bg-[#170D0C] px-3 py-2 font-mono text-xs text-[#E8593F]">
            {parsed.error}
          </div>
        ) : parsed.bytes.length === 0 ? (
          <div className="rounded-md border border-dashed border-[#1C3244] px-3 py-4 text-center font-mono text-xs text-[#5B7085]">
            Введите байты, чтобы увидеть контрольную сумму
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-md border border-[#1C3244] bg-[#050A14] p-3">
              <div className="font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">CRC-16</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#37DCF2]">
                0x{crc.toString(16).toUpperCase().padStart(4, "0")}
              </div>
            </div>
            <div className="rounded-md border border-[#1C3244] bg-[#050A14] p-3">
              <div className="font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">В кадр (big-endian)</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#E6EEF5]">
                {be.map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ")}
              </div>
            </div>
            <div className="rounded-md border border-[#1C3244] bg-[#050A14] p-3">
              <div className="font-mono text-[10px] uppercase tracking-wide text-[#5B7085]">Байт в кадре</div>
              <div className="mt-1 font-mono text-xl font-semibold text-[#8CA3B8]">{parsed.bytes.length}</div>
            </div>
          </div>
        )}

        {parsed.error === null && parsed.bytes.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {Array.from(parsed.bytes).map((b, i) => (
              <span key={i} className="rounded border border-[#1C3244] bg-[#050A14] px-1.5 py-0.5 font-mono text-[11px] text-[#B9CBD9]">
                {b.toString(16).toUpperCase().padStart(2, "0")}
              </span>
            ))}
          </div>
        ) : null}

        <p className="flex items-start gap-2 text-xs leading-relaxed text-[#5B7085]">
          <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Эталоны: '123456789' → 0x29B1, кадр 1A CF FC 1D 04 11 0A 00 → 0x8F1C.
          Нажмите 'Испортить бит' — контрольная сумма изменится до неузнаваемости: одна битовая ошибка не проходит незамеченной.
        </p>
      </div>
    </div>
  );
}
