# Проверка целостности данных курса: уникальность id, полнота задач/квизов, лаборатории
import io
import os
import re
import sys

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                    "..", "site", "src", "lib", "course")
MODULES = [
    "m01-intro", "m02-arch", "m03-rtos", "m04-csp", "m05-cfs",
    "m06-fprime", "m07-practice", "m08-telemetry", "m09-testing", "m10-final",
]

ok = True
ids = []
expected_no = 0
kinds = {"theory": 0, "problem": 0, "quiz": 0, "reference": 0}
labs = {"fsm-lab": 0, "crc-lab": 0, "beacon-lab": 0, "csp-lab": 0}

for m in MODULES:
    src = open(f"{ROOT}/{m}.ts", encoding="utf-8").read()
    expected_no += 1
    # номер модуля
    mo = re.search(r"no:\s*(\d+)", src)
    if not mo or int(mo.group(1)) != expected_no:
        print(f"FAIL {m}: no != {expected_no} ({mo.group(1) if mo else 'нет'})")
        ok = False
    # уроки
    for lid in re.findall(r'id:\s*"(\d+-\d+)"', src):
        ids.append((lid, m))
    for kind in re.findall(r'kind:\s*"(theory|problem|quiz|reference)"', src):
        kinds[kind] += 1
    for lab in re.findall(r'kind:\s*"(fsm-lab|crc-lab|beacon-lab|csp-lab)"', src):
        labs[lab] += 1
    # у задач обязателен problem, у квизов — quiz
    lesson_kind = re.findall(r'id:\s*"(\d+-\d+)",\s*\n\s*title:\s*"[^"]+",\s*\n\s*kind:\s*"(\w+)"', src)
    for lid, kind in lesson_kind:
        if kind == "problem" and "problem:" not in src:
            print(f"FAIL {m}/{lid}: kind=problem без поля problem")
            ok = False

# дубликаты id
seen = {}
for lid, m in ids:
    if lid in seen:
        print(f"FAIL: дубликат id {lid} в {m} и {seen[lid]}")
        ok = False
    seen[lid] = m

# сквозная нумерация модулей в id уроков
for lid, m in ids:
    mod_no = int(m.split("-")[0][1:])
    if int(lid.split("-")[0]) != mod_no:
        print(f"FAIL {m}: урок {lid} не соответствует номеру модуля {mod_no}")
        ok = False

print(f"Модулей: {len(MODULES)} (ожидалось 10)")
print(f"Уроков: {len(ids)}; по типам: {kinds}")
print(f"Лабораторий: {labs}")
print("OK" if ok else "ЕСТЬ ОШИБКИ")
sys.exit(0 if ok else 1)
