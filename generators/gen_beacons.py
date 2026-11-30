# Проверка эталонных CRC и генерация учебных биконов 'ПРИЗМА-1'
# Формат бикона (22 байта):
#   0..3   MAGIC "PRZ1"
#   4..7   UPTIME    uint32 LE, сек
#   8..9   VBATT     uint16 LE, мВ
#   10..11 TEMP_BATT int16  LE, 0.1 °C
#   12..13 TEMP_OBC  int16  LE, 0.1 °C
#   14     MODE      uint8 (0 SAFE, 1 NOMINAL, 2 SCIENCE)
#   15     FLAGS     uint8 (bit0 IWDG, bit1 UVLO, bit2 ADCS_FAIL)
#   16..19 RESETS    uint32 LE
#   20..21 CRC16     big-endian, CRC-16/CCITT-FALSE по байтам 0..19

import struct


def crc16_ccitt_false(data: bytes) -> int:
    crc = 0xFFFF
    for b in data:
        crc ^= b << 8
        for _ in range(8):
            crc = ((crc << 1) ^ 0x1021) if (crc & 0x8000) else (crc << 1)
            crc &= 0xFFFF
    return crc


def make_beacon(uptime, vbatt, t_batt, t_obc, mode, flags, resets):
    body = struct.pack(
        "<4sIHhhBBI",
        b"PRZ1", uptime, vbatt, t_batt, t_obc, mode, flags, resets,
    )
    assert len(body) == 20, len(body)
    crc = crc16_ccitt_false(body)
    return body + struct.pack(">H", crc)


def hx(data: bytes) -> str:
    return " ".join(f"{b:02X}" for b in data)


# --- Эталоны из задачи 7-2 ---
print("=== Эталоны CRC-16/CCITT-FALSE ===")
a = crc16_ccitt_false(b"123456789")
print(f'"123456789" -> 0x{a:04X}  (ожидается 0x29B1)  {"OK" if a == 0x29B1 else "FAIL"}')

frame = bytes.fromhex("1ACFFC1D04110A00")
b = crc16_ccitt_false(frame)
print(f"кадр 7-2   -> 0x{b:04X}  (ожидается 0x8F1C)  {'OK' if b == 0x8F1C else 'FAIL'}")

frame_bad = bytes.fromhex("1ACFFC1D04112A00")  # бит в DATA: 0x0A -> 0x2A
c = crc16_ccitt_false(frame_bad)
print(f"кадр битый -> 0x{c:04X}  (ожидается 0x89FA)  {'OK' if c == 0x89FA else 'FAIL'}")

# --- Биконы ---
print("\n=== Штатный бикон (NOMINAL, 5.6 суток полёта) ===")
good = make_beacon(
    uptime=483_201,   # 5 суток 14 ч
    vbatt=4123,       # 4.123 В
    t_batt=175,       # 17.5 °C
    t_obc=342,        # 34.2 °C
    mode=1,           # NOMINAL
    flags=0,
    resets=3,
)
print(f"len={len(good)}")
print(hx(good))
print("CRC =", f"0x{crc16_ccitt_false(good[:20]):04X}")

print("\n=== Аномальный бикон (задача 8-3: цикл перезагрузок) ===")
anom = make_beacon(
    uptime=187,       # всего 3 минуты после старта
    vbatt=3512,       # 3.512 В — батарея подсела
    t_batt=217,       # 21.7 °C
    t_obc=384,        # 38.4 °C
    mode=0,           # SAFE
    flags=0x01,       # IWDG reset
    resets=47,        # уже 47-й сброс
)
print(f"len={len(anom)}")
print(hx(anom))
print("CRC =", f"0x{crc16_ccitt_false(anom[:20]):04X}")

print("\n=== Бикон с повреждённым телом (для лаборатории: CRC FAIL) ===")
bad = bytearray(good)
bad[8] ^= 0x08  # портим один бит в VBATT: 4123 (0x1023) -> 0x1123 = 4387
print(hx(bytes(bad)))
print("CRC пересчитанный =", f"0x{crc16_ccitt_false(bytes(bad[:20])):04X}")
print("CRC в кадре       =", f"0x{bad[20] << 8 | bad[21]:04X}")

# --- Самопроверка распаковки аномального бикона (как в решении задачи) ---
print("\n=== Распаковка аномального бикона (Python-решение) ===")
magic, up, vb, tb, to, mode, flags, resets = struct.unpack("<4sIHhhBBI", anom[:20])
crc_got = (anom[20] << 8) | anom[21]
crc_calc = crc16_ccitt_false(anom[:20])
print(f"magic={magic.decode()} uptime={up} c vbatt={vb/1000:.3f} V "
      f"t_batt={tb/10:.1f} C t_obc={to/10:.1f} C mode={mode} flags=0x{flags:02X} "
      f"resets={resets}")
print(f"CRC в кадре 0x{crc_got:04X}, пересчёт 0x{crc_calc:04X} ->",
      "OK" if crc_got == crc_calc else "FAIL")

# Uptime в человеческий вид
print(f"483201 c = {483201/86400:.2f} суток = {483201//3600} ч {483201%3600//60} мин")

# Порог Li-ion: 3.512 В на банку 1S — уровень заряда грубо ~20-30%
print("VBATT 3512 мВ -> Li-ion 1S разряд: SoC ориентировочно 15-25%")
