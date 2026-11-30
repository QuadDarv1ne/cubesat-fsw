"use client";

// Общие утилиты интерактивных лабораторий: hex-парсер и CRC-16/CCITT-FALSE

/** CRC-16/CCITT-FALSE: полином 0x1021, init 0xFFFF — та же схема, что в задаче 7-2 */
export function crc16ccitt(data: Uint8Array): number {
  let crc = 0xffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i] << 8;
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc;
}

export function parseHex(input: string): { bytes: Uint8Array; error: string | null } {
  const cleaned = input.replace(/0[xX]/g, " ").replace(/[\s,;]+/g, " ").trim();
  if (!cleaned) return { bytes: new Uint8Array(0), error: null };
  const out: number[] = [];
  for (const part of cleaned.split(" ")) {
    if (!/^[0-9a-fA-F]+$/.test(part)) {
      return { bytes: new Uint8Array(0), error: `'${part}' — не шестнадцатеричная запись` };
    }
    if (part.length % 2 !== 0) {
      return { bytes: new Uint8Array(0), error: `'${part}' — нечётное число цифр, байты записывают парами` };
    }
    for (let i = 0; i < part.length; i += 2) {
      out.push(parseInt(part.slice(i, i + 2), 16));
    }
  }
  return { bytes: Uint8Array.from(out), error: null };
}

export function hex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0").toUpperCase()).join(" ");
}

/** Заголовок лаборатории в едином стиле курса */
export function LabHeader({ title, note }: { title: string; note?: string }) {
  return (
    <div className="border-b border-[#1C3244] px-4 py-3 sm:px-5">
      <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#37DCF2]">
        <span className="flex h-5 w-5 items-center justify-center rounded border border-[#2C5D74] text-[10px]">⚙</span>
        {title}
      </div>
      {note ? <p className="mt-1.5 text-xs leading-relaxed text-[#8CA3B8]">{note}</p> : null}
    </div>
  );
}
