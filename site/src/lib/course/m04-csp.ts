import type { CourseModule } from "./types";

export const CSP_SERVER_CODE = `/* Сервер на OBC: приём телеметрии подсистем по CSP (libcsp) */
#include <csp/csp.h>
#include <csp/csp_interface.h>

#define EPS_TLM_PORT   10
#define CMD_PORT       20

void csp_server_task(void) {
    csp_socket_t *sock = csp_socket(CSP_SO_RDPREQ);  /* надёжная доставка RDP */
    csp_bind(sock, CSP_ANY);                         /* все порты этого узла  */
    csp_listen(sock, 5);                             /* очередь подключений  */

    while (1) {
        csp_conn_t *conn = csp_accept(sock, CSP_MAX_TIMEOUT);
        if (!conn) continue;

        csp_packet_t *packet = csp_read(conn, 100);
        if (packet) {
            switch (csp_conn_dport(conn)) {
            case EPS_TLM_PORT: eps_tlm_handle(packet); break;   /* данные EPS  */
            case CMD_PORT:     cmd_echo_handle(packet); break;  /* echo-проверка */
            default: csp_service_handler(packet);               /* ping и пр. */
            }
            csp_buffer_free(packet);                 /* (А) пакет больше не нужен */
        }
        csp_close(conn);                             /* (Б) закрыть соединение    */
    }
}`;

export const CSP_CLIENT_CODE = `/* Клиент: OBC (адрес 1) запрашивает телеметрию у EPS (адрес 2) */
#define OBC_ADDR 1
#define EPS_ADDR 2

int eps_request_tlm(eps_tlm_t *out) {
    csp_conn_t *conn = csp_connect(CSP_PRIO_NORM, EPS_ADDR,
                                   EPS_TLM_PORT, 1000, CSP_O_RDP);
    if (!conn) return -1;                        /* EPS не отвечает */

    csp_packet_t *pkt = csp_buffer_get(sizeof(req_t));
    pkt->length     = sizeof(req_t);
    pkt->data[0]    = TLM_REQUEST;               /* тип запроса */
    csp_send(conn, pkt);                         /* буфер уходит стеку */

    csp_packet_t *reply = csp_read(conn, 2000);  /* ждём ответ до 2 с */
    int rc = -1;
    if (reply) {
        parse_eps_tlm(reply, out);               /* разобрать кадр EPS */
        csp_buffer_free(reply);                  /* освободить ответ!  */
        rc = 0;
    }
    csp_close(conn);
    return rc;
}`;

// Модуль 4. CubeSat Space Protocol
export const MODULE_4: CourseModule = {
  id: "m4",
  no: 4,
  title: "Протокол CSP",
  summary: "Сетевая модель борта: 32-битный заголовок, адреса узлов, порты и практика libcsp.",
  lessons: [
    {
      id: "4-1",
      title: "Сетевая модель CSP",
      kind: "theory",
      minutes: 10,
      summary: "Как один протокол объединяет OBC, EPS, ADCS и COM поверх CAN и UART.",
      blocks: [
        {
          kind: "p",
          text: "**CubeSat Space Protocol (CSP)** создан в университете Ольборга (Дания) для студенческого спутника AAUSAT3 и стал де-факто стандартом обмена на борту малых аппаратов. Идея проста: раз борт — это сеть узлов, пусть он работает **как интернет в миниатюре**: адресация узлов, порты приложений, необязательная надёжная доставка, поверх любого транспорта.",
        },
        {
          kind: "table",
          head: ["Поле заголовка", "Биты", "Значение"],
          rows: [
            ["Priority", "31–30 (2)", "Приоритет: CRITICAL=0, HIGH=1, NORM=2 (по умолчанию), LOW=3"],
            ["Source address (SRC)", "29–25 (5)", "Узел-отправитель (до 32 узлов)"],
            ["Destination address (DST)", "24–20 (5)", "Узел-получатель"],
            ["Destination port (DPORT)", "19–14 (6)", "Приложение-получатель (до 64 портов)"],
            ["Source port (SPORT)", "13–8 (6)", "Приложение-отправитель"],
            ["Flags", "7–0 (8)", "FCRC32=0x01, FRDP=0x02, FHMAC=0x08, FFRAG=0x10 (libcsp 2.1)"],
          ],
        },
        {
          kind: "p",
          text: "Весь заголовок — **ровно 32 бита**, четыре байта: минимализм ради маленьких кадров. Порты работают как в UDP: адрес выбирает узел, порт — приложение внутри узла. Первые номера портов зарезервированы за сервисами стека: `CSP_PING=1`, `CSP_PS=2`, `CSP_MEMFREE=3`, `CSP_REBOOT=4`, `CSP_BUF_FREE=5`, `CSP_UPTIME=6` — поэтому прикладные порты в примерах курса начинаются с 10. Адреса закрепим так: `OBC=1, EPS=2, ADCS=3, COM=4`, порты `EPS_TLM=10, CMD=20`.",
        },
        { kind: "csp-lab" },
        {
          kind: "list",
          items: [
            "**Транспорт.** CSP не привязан к физике: пакеты переносятся через CAN, I²C, UART (KISS-фрейминг), RadioLink — стек сам выбирает интерфейс по таблице маршрутов.",
            "**Надёжность по запросу.** Базовая доставка — как UDP. Флаг FRDP включает транспорт с подтверждением и повторами: критичные команды идут с RDP, потоковая телеметрия — без.",
            "**Сервисные функции.** `csp_ping()` проверяет достижимость узла, `csp_ps()` — состояние памяти, `csp_reboot()` — удалённая перезагрузка подсистемы.",
            "**Безопасность.** Опционально: контроль целостности CRC32, аутентификация HMAC и фрагментация длинных сообщений (FFRAG). Ранние версии libcsp поддерживали шифрование XTEA, но из ветки 2.x оно удалено.",
          ],
        },
        {
          kind: "callout",
          tone: "key",
          title: "Почему не «просто CAN»",
          text: "CAN даёт кадры до 8 байт и адресацию сообщений, но не маршрутизацию между узлами и не порты приложений. CSP добавляет сетевой слой, оставаясь достаточно лёгким для микроконтроллера с 8 КБ ОЗУ. Открытая реализация — библиотека libcsp (GitHub).",
        },
      ],
    },
    {
      id: "4-2",
      title: "Практика libcsp: сервер и клиент",
      kind: "theory",
      minutes: 11,
      summary: "Живой код обеих сторон: сокет, привязка, соединение, чтение и освобождение буферов.",
      blocks: [
        {
          kind: "p",
          text: "Серверная сторона на OBC выглядит так: создаём сокет с флагом надёжной доставки, привязываем его к портам узла и входим в цикл приёма. Обратите внимание на две обязательные операции — освобождение пакета и закрытие соединения.",
        },
        { kind: "code", caption: "libcsp · сервер телеметрии на OBC", code: CSP_SERVER_CODE, lang: "C · libcsp" },
        {
          kind: "p",
          text: "Клиентская сторона — «опрос по требованию»: OBC открывает соединение с EPS, отправляет запрос и ждёт ответ. Это типовой паттерн «запрос-ответ» между подсистемами.",
        },
        { kind: "code", caption: "libcsp · клиент запроса телеметрии", code: CSP_CLIENT_CODE, lang: "C · libcsp" },
        {
          kind: "callout",
          tone: "warn",
          title: "Дисциплина буферов",
          text: "Пул пакетов CSP — фиксированный массив (типично 10–20 буферов по 256 байт). Каждый пакет, полученный из csp_read() или взятый csp_buffer_get(), должен быть освобождён csp_buffer_free() ровно один раз. Утечка одного буфера в час — и через сутки CSP на борту замолкает. Это классика, и именно её мы разберём в задаче ниже.",
        },
      ],
    },
    {
      id: "4-3",
      title: "Задача: утечка буферов CSP",
      kind: "problem",
      minutes: 15,
      summary: "Через 14 часов орбиты борт перестал отвечать. Найдите утечку в цикле опроса EPS.",
      problem: {
        topic: "libcsp · управление памятью",
        difficulty: 2,
        statement: [
          {
            kind: "p",
            text: "Кубсат стабильно работал 14 часов. Затем наземная станция перестала получать телеметрию EPS; `csp_ping` на узел EPS отвечает, но приложение OBC больше не шлёт запросы. В логе — одна строка перед «молчанием»:",
          },
          {
            kind: "code",
            caption: "Последнее сообщение журнала",
            code: `[ERR] csp_buffer_get: no free buffers left (pool: 10 x 256 B)`,
            lang: "журнал OBC",
          },
          {
            kind: "code",
            caption: "Код цикла опроса EPS · раз в 5 секунд",
            code: `static void eps_poll_task(void *arg) {
    for (;;) {
        csp_conn_t *conn = csp_connect(CSP_PRIO_NORM, EPS_ADDR,
                                       EPS_TLM_PORT, 500, 0);
        if (!conn) { vTaskDelay(pdMS_TO_TICKS(5000)); continue; }

        csp_packet_t *req = csp_buffer_get(64);
        req->length  = 1;
        req->data[0] = TLM_REQUEST;
        csp_send(conn, req);                    /* запрос ушел в стек */

        csp_packet_t *reply = csp_read(conn, 2000);
        if (reply) {
            eps_tlm_cache_update(reply);        /* (1) обновить кэш  */
            log_eps_tlm(reply);                 /* (2) записать в ЖУРНАЛ */
        } else {
            log_warn("EPS timeout");            /* (3) нет ответа */
        }
        vTaskDelay(pdMS_TO_TICKS(5000));
        /* ... и снова в цикл */
    }
}`,
          },
          {
            kind: "p",
            text: "Задание: найдите утечку, объясните, почему `csp_ping` продолжает работать, и исправьте цикл.",
          },
        ],
        hints: [
          "Сравните количество операций csp_buffer_get и csp_buffer_free в одной итерации цикла.",
          "csp_send() передаёт владение буфером запроса стеку — стек освободит его сам. А что происходит с буфером ответа reply?",
          "Ветка таймаута (3) не получает reply вовсе — значит, там и освобождать нечего. В какой ветке буфер теряется?",
        ],
        steps: [
          {
            title: "Шаг 1. Считаем буферы на итерацию",
            text: "За один цикл: один csp_buffer_get (запрос) и ноль csp_buffer_free. Буфер запроса стек освобождает сам после отправки — это корректно. А вот буфер reply, полученный из csp_read(), после eps_tlm_cache_update() и log_eps_tlm() никому не возвращается. Один потерянный буфер каждые 5 секунд.",
          },
          {
            title: "Шаг 2. Арифметика аварии",
            text: "Пул из 10 буферов. Потеря по одному каждые 5 с — 720 буферов в час. Первые потерянные буферы съедают пул за 50 секунд (10 × 5 с), но стек переживает это молча: свободные буферы ещё возвращаются от других задач. Полное исчерпание — когда суммарные утечки перекроют пул; на борту это случилось на 14-м часу из-за периодической ошибки RDP и повторных соединений.",
          },
          {
            title: "Шаг 3. Почему ping живёт, а опрос — нет",
            text: "csp_ping() использует сервисный обработчик внутри стека и к пулу прикладных буферов почти не обращается — он генерирует ответ сам. Поэтому узел EPS «отвечает», а прикладной цикл, которому нужен csp_buffer_get(64), получает NULL и молчит. Диагноз по журналу однозначен.",
          },
          {
            title: "Шаг 4. Исправление — один csp_buffer_free",
            text: "Освобождаем reply сразу после использования, в ветке успеха. В ветке таймаута освобождать нечего — reply равен NULL.",
            code: {
              caption: "Исправленный цикл опроса",
              code: `csp_packet_t *reply = csp_read(conn, 2000);
if (reply) {
    eps_tlm_cache_update(reply);
    log_eps_tlm(reply);
    csp_buffer_free(reply);     /* <-- было пропущено */
} else {
    log_warn("EPS timeout");
}`,
              lang: "C · libcsp",
            },
          },
          {
            title: "Шаг 5. Страховка на будущее",
            text: "Хорошая практика — мониторить пул телеметрией: счётчик свободных буферов сам становится каналом здоровья борта. Если он монотонно убывает — где-то утечка, и FDIR успеет перезапустить задачу до полного молчания.",
          },
        ],
        answer:
          "Утечка — буфер reply после csp_read() не освобождался (одна csp_buffer_free отсутствовала). Ping работал, потому что сервисный обработчик стека не зависит от исчерпанного пула прикладных буферов. Исправление: csp_buffer_free(reply) после использования.",
        pitfalls: [
          "Освобождать буфер запроса после csp_send() — двойное освобождение: стек уже владеет им.",
          "Добавлять csp_buffer_free(reply) в ветку таймаута — освобождение NULL.",
          "Не мониторить счётчик свободных буферов в телеметрии: утечку можно было поймать за часы до отказа.",
        ],
      },
    },
  ],
};
