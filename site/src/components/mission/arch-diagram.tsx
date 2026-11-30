"use client";

import { useState } from "react";

interface NodeProps {
  x: number; y: number; w: number; h: number;
  title: string; sub: string; active: boolean;
  onEnter: () => void; onLeave: () => void;
  accent?: boolean;
}

function Node({ x, y, w, h, title, sub, active, onEnter, onLeave, accent }: NodeProps) {
  return (
    <g
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      className="cursor-default"
    >
      <rect
        x={x} y={y} width={w} height={h} rx={7}
        fill={active ? "#12354a" : "#0B1626"}
        stroke={active ? "#37DCF2" : accent ? "#2C5D74" : "#1C3244"}
        strokeWidth={active ? 1.8 : 1.2}
        style={{ transition: "fill 0.25s, stroke 0.25s" }}
      />
      <text x={x + w / 2} y={y + 24} textAnchor="middle" className="fill-[#E6EEF5] font-mono text-[13px] font-semibold">
        {title}
      </text>
      <text x={x + w / 2} y={y + 43} textAnchor="middle" className="fill-[#8CA3B8] text-[10.5px]">
        {sub}
      </text>
    </g>
  );
}

export function ArchDiagram() {
  const [active, setActive] = useState<string | null>(null);
  const set = (id: string | null) => () => setActive(id);
  const isOn = (id: string) => active === id;

  // линии шины CSP к подсистемам
  const busTargets = [
    { id: "EPS", x: 150, yTop: 150 },
    { id: "ADCS", x: 150, yTop: 320 },
    { id: "COM", x: 850, yTop: 150 },
    { id: "PL", x: 850, yTop: 320 },
  ];

  return (
    <div className="w-full">
      <svg viewBox="0 0 1000 660" className="w-full" role="img" aria-label="Схема архитектуры бортового ПО кубсата">
        <defs>
          <marker id="arrow" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
            <polygon points="0 0, 9 3.5, 0 7" fill="#8CA3B8" />
          </marker>
        </defs>

        {/* наземный сегмент */}
        <Node x={360} y={16} w={280} h={62} title="Наземный сегмент" sub="ЦУП / приёмные станции" active={isOn("GROUND")} onEnter={set("GROUND")} onLeave={set(null)} accent />

        {/* радиоканал */}
        <line x1={480} y1={78} x2={480} y2={126} stroke={active ? "#37DCF2" : "#3C4650"} strokeWidth={1.4} className="flow-line" />
        <line x1={480} y1={126} x2={480} y2={168} stroke={active ? "#37DCF2" : "#3C4650"} strokeWidth={1.4} className="flow-line" markerEnd="url(#arrow)" />
        <text x={492} y={112} className="fill-[#8CA3B8] font-mono text-[10px]">команды ↓ / телеметрия ↑</text>

        {/* OBC */}
        <g onMouseEnter={set("OBC")} onMouseLeave={set(null)}>
          <rect
            x={330} y={168} width={340} height={300} rx={9}
            fill={isOn("OBC") ? "#10283c" : "#0B1626"}
            stroke={isOn("OBC") ? "#37DCF2" : "#2C5D74"} strokeWidth={isOn("OBC") ? 2 : 1.4}
            style={{ transition: "fill 0.25s, stroke 0.25s" }}
          />
          <rect x={330} y={168} width={340} height={38} rx={9} fill="#2C5D74" />
          <text x={500} y={193} textAnchor="middle" className="fill-white font-mono text-[13px] font-semibold">Бортовой компьютер (OBC)</text>
          {[
            ["Прикладной уровень", "диспетчер · телеметрия · режимы · команды"],
            ["Фреймворк", "NASA cFS · F Prime · KubOS"],
            ["ОС реального времени", "FreeRTOS / Zephyr"],
            ["Драйверы", "CAN · UART · SPI · I²C · GPIO"],
          ].map(([t, s], i) => (
            <g key={t}>
              <rect x={348} y={222 + i * 60} width={304} height={50} rx={5} fill="#0E1F30" stroke="#1C3244" strokeWidth={1} />
              <text x={500} y={243 + i * 60} textAnchor="middle" className="fill-[#37DCF2] text-[11px] font-medium">{t}</text>
              <text x={500} y={260 + i * 60} textAnchor="middle" className="fill-[#8CA3B8] font-mono text-[10px]">{s}</text>
            </g>
          ))}
        </g>

        {/* подсистемы */}
        <Node x={60} y={150} w={180} h={110} title="EPS" sub="электропитание" active={isOn("EPS")} onEnter={set("EPS")} onLeave={set(null)} />
        <Node x={60} y={320} w={180} h={110} title="ADCS" sub="ориентация" active={isOn("ADCS")} onEnter={set("ADCS")} onLeave={set(null)} />
        <Node x={760} y={150} w={180} h={110} title="COM" sub="радиоканал" active={isOn("COM")} onEnter={set("COM")} onLeave={set(null)} />
        <Node x={760} y={320} w={180} h={110} title="Полезная нагрузка" sub="приборы и датчики" active={isOn("PL")} onEnter={set("PL")} onLeave={set(null)} />

        {/* шина CSP */}
        <rect x={80} y={545} width={840} height={70} rx={8} fill={isOn("CSP") ? "#2a1616" : "#160e0d"} stroke="#E8593F" strokeWidth={1.4}
          onMouseEnter={set("CSP")} onMouseLeave={set(null)} className="cursor-default" />
        <text x={500} y={575} textAnchor="middle" className="fill-[#E8593F] font-mono text-[13px] font-semibold">CubeSat Space Protocol (CSP)</text>
        <text x={500} y={596} textAnchor="middle" className="fill-[#8CA3B8] text-[10.5px]">
          сетевой слой · 32-битный заголовок · адресация узлов и портов · транспорт CAN / UART
        </text>

        {/* соединения шины */}
        <line x1={500} y1={545} x2={500} y2={468} stroke={active ? "#E8593F" : "#5a3532"} strokeWidth={1.6} className="flow-line" />
        {busTargets.map((t) => (
          <g key={t.id}>
            <line x1={t.x} y1={545} x2={t.x} y2={t.yTop + 110} stroke={isOn(t.id) ? "#E8593F" : "#5a3532"} strokeWidth={1.4} />
            <line x1={t.x} y1={t.yTop + 110} x2={t.x} y2={t.yTop + 92} stroke={isOn(t.id) ? "#E8593F" : "#5a3532"} strokeWidth={1.4} className="flow-line" markerEnd="url(#arrow)" />
          </g>
        ))}
      </svg>
      <p className="mt-3 text-center text-xs text-[#8CA3B8]">
        Наведите курсор на блок: подсистема подсветится, поток телеметрии ускорится. Составлено по [4; 10; 11].
      </p>
    </div>
  );
}
