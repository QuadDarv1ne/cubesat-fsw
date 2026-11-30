# -*- coding: utf-8 -*-
# Проверка CRC-16/CCITT-FALSE (poly 0x1021, init 0xFFFF) для примера в задаче
import io
import sys

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8", errors="replace")


def crc16_ccitt(data: bytes) -> int:
    crc = 0xFFFF
    for byte in data:
        crc ^= byte << 8
        for _ in range(8):
            crc = ((crc << 1) ^ 0x1021) if (crc & 0x8000) else (crc << 1)
            crc &= 0xFFFF
    return crc

# контрольное значение стандарта
print("check '123456789' ->", hex(crc16_ccitt(b"123456789")))  # должно быть 0x29B1

# пример кадра: SYNC 1A CF FC 1D | LEN=04 | CMD=0x11 | DATA 0A 00
frame = bytes([0x1A, 0xCF, 0xFC, 0x1D, 0x04, 0x11, 0x0A, 0x00])
crc = crc16_ccitt(frame)
print("frame:", frame.hex(" "), "-> CRC:", hex(crc), f"({crc:04X})")

# то же, но с испорченным битом в поле DATA (0x0A -> 0x2A)
bad = bytes([0x1A, 0xCF, 0xFC, 0x1D, 0x04, 0x11, 0x2A, 0x00])
print("corrupted frame CRC:", hex(crc16_ccitt(bad)))

# Проверка трассировки конечного автомата EPS
# Правила: SAFE->NOMINAL при SoC>=35; NOMINAL->SCIENCE при >=85; SCIENCE->NOMINAL при <80; NOMINAL->SAFE при <30
def step(state, soc):
    if state == "SAFE":
        return "NOMINAL" if soc >= 35 else "SAFE"
    if state == "NOMINAL":
        if soc >= 85: return "SCIENCE"
        if soc < 30: return "SAFE"
        return "NOMINAL"
    if state == "SCIENCE":
        return "NOMINAL" if soc < 80 else "SCIENCE"
    return state

state = "SAFE"
trace = []
for soc in [25, 40, 64, 88, 58, 31, 26]:
    state = step(state, soc)
    trace.append(f"{soc}%->{state}")
print("FSM trace:", " ".join(trace))
