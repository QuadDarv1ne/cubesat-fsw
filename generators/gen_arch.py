# -*- coding: utf-8 -*-
"""Рисунок 2: схема архитектуры бортового ПО кубсата (HTML/CSS -> PNG)."""
import os
from playwright.sync_api import sync_playwright

import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets")
os.makedirs(OUT, exist_ok=True)

HTML = """<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
* { margin:0; padding:0; box-sizing:border-box;
    font-family:'DejaVu Sans','Noto Sans',sans-serif; }
body { background:#fff; }
#diagram { width:1560px; height:838px; background:#fff; position:relative; padding:26px 30px; }
.ground { position:absolute; left:50%; transform:translateX(-50%); top:26px;
  border:1.6px solid #55606A; background:#F4F4F4; border-radius:6px;
  padding:12px 30px; text-align:center; }
.ground b { font-size:19px; color:#1A1A1A; }
.ground span { display:block; font-size:14px; color:#55606A; margin-top:4px; }
.link { position:absolute; left:50%; transform:translateX(-50%); top:104px;
  font-size:13.5px; color:#3C4650; text-align:center; line-height:1.35; }
.link small { color:#7A828A; font-size:12.5px; }
svg.wires { position:absolute; inset:0; width:1560px; height:838px; }
.sub { position:absolute; width:250px; border:1.6px solid #2E5E8C;
  background:#EDF2F8; border-radius:6px; padding:10px 14px; }
.sub h4 { font-size:17px; color:#173A5C; }
.sub p { font-size:13px; color:#3C4650; margin-top:5px; line-height:1.4; }
.obc { position:absolute; left:50%; transform:translateX(-50%); top:238px;
  width:640px; border:2.4px solid #173A5C; border-radius:8px; background:#FFFFFF; }
.obc > h3 { text-align:center; font-size:19px; color:#fff; background:#2E5E8C;
  padding:9px 0; border-radius:5px 5px 0 0; }
.layer { border-top:1px dashed #9FB2C4; padding:9px 16px 10px; }
.layer b { font-size:14.5px; color:#173A5C; }
.layer p { font-size:13.5px; color:#3C4650; margin-top:3px; line-height:1.45; }
.apps { display:flex; gap:8px; flex-wrap:wrap; margin-top:6px; }
.apps div { font-size:12.5px; border:1px solid #2E5E8C; background:#EDF2F8;
  color:#173A5C; border-radius:4px; padding:4px 9px; }
.bus { position:absolute; left:60px; right:60px; top:742px;
  border:1.8px solid #B84A39; background:#FBF1EE; border-radius:6px;
  padding:10px 18px; text-align:center; }
.bus b { font-size:16px; color:#8A3A2C; }
.bus span { display:block; font-size:13px; color:#5A4A44; margin-top:3px; }
.cap { position:absolute; right:30px; top:30px; font-size:12.5px; color:#7A828A; }
</style></head><body>
<div id="diagram">
  <div class="cap">Составлено по: [4], [10], [11]</div>

  <div class="ground"><b>Наземный сегмент</b><span>ЦУП / приёмные станции</span></div>
  <div class="link">радиоканал UHF / VHF / S-band<br><small>команды &darr;&nbsp;&nbsp;&nbsp;&nbsp;телеметрия &uarr;</small></div>

  <div class="sub" style="left:40px; top:300px;"><h4>EPS</h4><p>контроллер питания: балансировка, защита АКБ, профили энергопотребления</p></div>
  <div class="sub" style="left:40px; top:520px;"><h4>ADCS</h4><p>контроллер ориентации: B-dot, маховики, магнитометры, солнечные датчики</p></div>
  <div class="sub" style="right:40px; top:300px;"><h4>COM</h4><p>радиомодуль: приём команд, передача телеметрии, аварийный бикон</p></div>
  <div class="sub" style="right:40px; top:520px;"><h4>Полезная нагрузка</h4><p>приборы и датчики: сбор данных, буферизация, первичная обработка</p></div>

  <div class="obc">
    <h3>Бортовой компьютер (OBC)</h3>
    <div class="layer"><b>Прикладной уровень</b>
      <div class="apps">
        <div>диспетчер / планировщик</div><div>телеметрия и журнал</div>
        <div>управление режимами</div><div>обработка команд</div>
        <div>контроль целостности</div>
      </div>
    </div>
    <div class="layer"><b>Уровень фреймворков</b>
      <p>NASA cFS (ядро cFE + OSAL)&nbsp;&nbsp;|&nbsp;&nbsp;F Prime (JPL)&nbsp;&nbsp;|&nbsp;&nbsp;KubOS</p>
    </div>
    <div class="layer"><b>ОС реального времени</b>
      <p>FreeRTOS / Zephyr: планировщик задач, очереди сообщений, таймеры</p>
    </div>
    <div class="layer"><b>Драйверы и аппаратные интерфейсы</b>
      <p>CAN&nbsp;&middot;&nbsp;UART&nbsp;&middot;&nbsp;SPI&nbsp;&middot;&nbsp;I&sup2;C&nbsp;&middot;&nbsp;GPIO&nbsp;&middot;&nbsp;SD-накопитель</p>
    </div>
  </div>

  <div class="bus"><b>CubeSat Space Protocol (CSP)</b>
    <span>сетевой слой с 32-битным заголовком: адресация узлов и портов, маршрутизация; транспорт CAN / UART</span>
  </div>

  <svg class="wires">
    <defs>
      <marker id="ar" markerWidth="9" markerHeight="7" refX="8" refY="3.5" orient="auto">
        <polygon points="0 0, 9 3.5, 0 7" fill="#55606A"/>
      </marker>
    </defs>
    <!-- ground -> COM -->
    <line x1="795" y1="152" x2="1320" y2="152" stroke="#55606A" stroke-width="1.4"/>
    <line x1="1320" y1="152" x2="1320" y2="296" stroke="#55606A" stroke-width="1.4" marker-end="url(#ar)"/>
    <!-- COM -> ground (telemetry) -->
    <line x1="1355" y1="296" x2="1355" y2="152" stroke="#55606A" stroke-width="1.4"/>
    <line x1="1355" y1="152" x2="830" y2="152" stroke="#55606A" stroke-width="1.4" marker-end="url(#ar)"/>
    <!-- CSP bus verticals to OBC and subsystems -->
    <line x1="780" y1="742" x2="780" y2="672" stroke="#B84A39" stroke-width="1.6"/>
    <line x1="290" y1="742" x2="290" y2="435" stroke="#B84A39" stroke-width="1.6" marker-end="url(#ar)"/>
    <line x1="290" y1="742" x2="290" y2="655" stroke="#B84A39" stroke-width="1.6"/>
    <line x1="1280" y1="742" x2="1280" y2="435" stroke="#B84A39" stroke-width="1.6" marker-end="url(#ar)"/>
    <line x1="1280" y1="742" x2="1280" y2="655" stroke="#B84A39" stroke-width="1.6"/>
  </svg>
</div>
</body></html>"""

with open(f"{OUT}/arch.html", "w", encoding="utf-8") as f:
    f.write(HTML)

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1600, "height": 980},
                            device_scale_factor=2)
    page.goto(f"file://{OUT}/arch.html")
    page.wait_for_timeout(400)
    page.locator("#diagram").screenshot(path=f"{OUT}/fig2_arch.png")
    browser.close()
print("fig2 OK")
