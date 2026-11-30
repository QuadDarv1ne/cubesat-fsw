import type { CourseModule } from "./types";

export const FREERTOS_CODE = `/* FreeRTOS: сбор телеметрии и передача по UART */
#include "FreeRTOS.h"
#include "task.h"
#include "queue.h"
#include "semphr.h"

typedef struct { uint32_t uptime_ms; float batt_v; int16_t temp_c; } tlm_frame_t;

static QueueHandle_t tlm_queue;
static SemaphoreHandle_t uart_mutex;

/* Задача 1: опрос датчиков каждые 500 мс */
static void telemetry_task(void *arg) {
    TickType_t wake = xTaskGetTickCount();
    tlm_frame_t f;
    for (;;) {
        f.uptime_ms = xTaskGetTickCount() * portTICK_PERIOD_MS;
        f.batt_v    = eps_read_voltage();          /* опрос EPS по I2C */
        f.temp_c    = tmp102_read();
        xQueueSend(tlm_queue, &f, pdMS_TO_TICKS(10));
        vTaskDelayUntil(&wake, pdMS_TO_TICKS(500)); /* период без дрейфа */
    }
}

/* Задача 2: передатчик, забирает кадры из очереди */
static void tx_task(void *arg) {
    tlm_frame_t f;
    for (;;) {
        if (xQueueReceive(tlm_queue, &f, portMAX_DELAY) == pdTRUE) {
            xSemaphoreTake(uart_mutex, portMAX_DELAY);  /* UART общий */
            uart_write((uint8_t *)&f, sizeof(f));
            xSemaphoreGive(uart_mutex);
        }
    }
}

int main(void) {
    hw_init();
    tlm_queue  = xQueueCreate(8, sizeof(tlm_frame_t));
    uart_mutex = xSemaphoreCreateMutex();
    xTaskCreate(telemetry_task, "TLM", 512, NULL, 3, NULL);
    xTaskCreate(tx_task,        "TX",  512, NULL, 2, NULL);
    vTaskStartScheduler();       /* управление получает планировщик */
    for (;;);
}`;

export const ZEPHYR_CODE = `/* Zephyr RTOS: то же самое — поток и очередь сообщений */
#include <zephyr/kernel.h>

K_MSGQ_DEFINE(tlm_q, sizeof(struct tlm_frame), 8, 4);  /* 8 кадров, выравнивание 4 */

void telemetry_thread(void)
{
    struct tlm_frame f;
    int64_t t0 = k_uptime_get();

    while (true) {
        collect_housekeeping(&f, k_uptime_get() - t0);
        k_msgq_put(&tlm_q, &f, K_MSEC(10));     /* ожидание места в очереди */
        k_sleep(K_SECONDS(1));                  /* относительная задержка */
    }
}

/* Статическое определение потока: стек 1024 байта, приоритет 5 */
K_THREAD_DEFINE(tlm_tid, 1024, telemetry_thread,
                NULL, NULL, NULL, 5, 0, 0);`;

// Модуль 3. ОС реального времени: FreeRTOS, Zephyr и планирование
export const MODULE_3: CourseModule = {
  id: "m3",
  no: 3,
  title: "ОС реального времени",
  summary: "FreeRTOS и Zephyr: задачи, приоритеты, очереди. Первая задача — разбор джиттера телеметрии.",
  lessons: [
    {
      id: "3-1",
      title: "FreeRTOS: задачи, очереди, мьютексы",
      kind: "theory",
      minutes: 12,
      summary: "Вытесняющий планировщик, приоритеты и межзадачный обмен — фундамент полётного кода.",
      blocks: [
        {
          kind: "p",
          text: "**FreeRTOS** — самая распространённая ОСРВ во встраиваемых системах и на борту малых аппаратов. Ядро даёт вытесняющий планировщик: задача с более высоким приоритетом **всегда** прерывает задачу с низким. В FreeRTOS приоритет задаётся числом — **чем больше, тем выше** приоритет.",
        },
        {
          kind: "code",
          caption: "FreeRTOS · две задачи и очередь",
          code: FREERTOS_CODE,
          lang: "C · FreeRTOS",
        },
        {
          kind: "callout",
          tone: "key",
          title: "vTaskDelayUntil против vTaskDelay",
          text: "vTaskDelay(500) — «спи 500 мс от момента пробуждения»: погрешность копится, и период дрейфует. vTaskDelayUntil(&wake, 500) — «проснись в заранее назначенный тик»: период стабилен. Для телеметрии и контуров управления используют только DelayUntil.",
        },
        {
          kind: "p",
          text: "Три примитива решают 90 % задач межзадачного взаимодействия. **Очередь** (xQueueSend / xQueueReceive) передаёт данные копированием — телеметрические кадры, команды. **Мьютекс** защищает общий ресурс (UART, I²C-шина) с наследованием приоритета. **Бинарный семафор / группа событий** сигнализирует о завершении асинхронной операции — например, «приём пакета завершён» из прерывания.",
        },
        {
          kind: "table",
          head: ["API FreeRTOS", "Что делает", "Типовое применение на борту"],
          rows: [
            ["xTaskCreate()", "Создать задачу (стек, приоритет)", "Телеметрия, передатчик, планировщик режимов"],
            ["vTaskDelayUntil()", "Абсолютная задержка", "Периодический опрос датчиков"],
            ["xQueueSend() / xQueueReceive()", "Очередь с копированием", "Кадры телеметрии, команды с Земли"],
            ["xSemaphoreTake() / Give()", "Мьютекс или семафор", "Эксклюзивный доступ к UART/I²C"],
            ["xTaskGetTickCount()", "Системное время в тиках", "Метки времени телеметрии"],
          ],
        },
      ],
    },
    {
      id: "3-2",
      title: "Zephyr и сравнение RTOS",
      kind: "theory",
      minutes: 9,
      summary: "Вторая главная ОСРВ и правила выбора между FreeRTOS и Zephyr.",
      blocks: [
        {
          kind: "p",
          text: "**Zephyr Project** — ОСРВ под эгидой Linux Foundation: открытый код, растущая экосистема, встроенные драйверы сотен плат и подсистема Bluetooth/LPWAN. Код выглядит иначе — декларативно: очередь и поток описываются макросами на этапе компиляции.",
        },
        {
          kind: "code",
          caption: "Zephyr · поток и очередь сообщений",
          code: ZEPHYR_CODE,
          lang: "C · Zephyr",
        },
        {
          kind: "p",
          text: "Ключевая идея Zephyr — **devicetree**: дерево устройств описывает аппаратуру платы декларативно (какие UART на каких пинах, какой датчик на каком I²C-адресе). Код становится переносимым между платами без правок драйверного слоя. У FreeRTOS такого механизма нет — конфигурация железа остаётся в вашем BSP.",
        },
        {
          kind: "table",
          head: ["Критерий", "FreeRTOS", "Zephyr"],
          rows: [
            ["Лицензия", "MIT", "Apache 2.0"],
            ["Минимальный след", "~6–12 КБ флеш, <1 КБ ОЗУ", "~30–50 КБ флеш, ~8 КБ ОЗУ"],
            ["Конфигурация железа", "Ваш BSP + CMSIS", "Devicetree + Kconfig, сотни готовых плат"],
            ["Драйверы и протоколы", "Свои или от вендора", "Встроенные: I²C, SPI, CAN, BLE, LoRa"],
            ["Сертификация/безопасность", "SafeRTOS (коммерч.)", "Ветки с аудитом (IEC 61508, процесс)"],
            ["Где чаще встречается на кубсатах", "Классические OBC на STM32", "Новые платформы, IoT-нагрузки"],
          ],
        },
        {
          kind: "callout",
          tone: "info",
          title: "Правило выбора",
          text: "Узкий STM32 с 192 КБ флеша и жёстким энергобюджетом — FreeRTOS. Нужна переносимость между платами, готовые драйверы и BLE/LPWAN для полезной нагрузки — Zephyr. Обе ОС обеспечивают детерминированное время отклика, которого требует контур ориентации.",
        },
        {
          kind: "p",
          text: "Теперь вы знаете, как планировщик и приоритеты устроены «в теории». Закрепим разбором реальной неисправности — джиттером телеметрии.",
        },
      ],
    },
    {
      id: "3-3",
      title: "Задача: джиттер телеметрии",
      kind: "problem",
      minutes: 15,
      summary: "Кадры телеметрии приходят с опозданием до 300 мс. Найдите причину и исправьте приоритеты.",
      problem: {
        topic: "FreeRTOS · планирование",
        difficulty: 1,
        statement: [
          {
            kind: "p",
            text: "На борту 1U-кубсата работают три задачи. Телеметрия должна уходить строго каждые 500 мс, но наземная станция фиксирует дрожание меток времени до **300 мс**. Порядок старта и приоритеты — в листинге.",
          },
          {
            kind: "code",
            caption: "Проблемный код · приоритеты и запись",
            code: `/* Симптом: метки времени телеметрии "плавают" на ±300 мс */
xTaskCreate(telemetry_task, "TLM", 512, NULL, 1, NULL);  /* период 500 мс  */
xTaskCreate(log_task,       "LOG", 512, NULL, 2, NULL);  /* запись SD каждые 2 с */
xTaskCreate(cmd_task,       "CMD", 512, NULL, 3, NULL);  /* приём команд */

static void log_task(void *arg) {
    for (;;) {
        vTaskDelay(pdMS_TO_TICKS(2000));
        sd_write_log_block();      /* занимает до 700 мс, держит UART для отладки */
    }
}

static void telemetry_task(void *arg) {
    for (;;) {
        vTaskDelay(pdMS_TO_TICKS(500));     /* (1) */
        collect_and_send_tlm();             /* (2) пишет в тот же UART */
    }
}`,
          },
          {
            kind: "p",
            text: "Задание: объясните, откуда берётся джиттер, назначьте приоритеты по правилу **rate-monotonic** и внесите в код две правки, устраняющие дрейф периода и конфликт за UART.",
          },
        ],
        hints: [
          "Сравните приоритет задачи с самым коротким периодом с приоритетами остальных задач. В FreeRTOS большее число = более высокий приоритет.",
          "vTaskDelay отсчитывает задержку от момента пробуждения задачи, а не от начала периода — что происходит с накопленной погрешностью?",
          "Задача LOG пишет в UART до 700 мс, имея приоритет выше TLM. Как телеметрия ждёт освобождения UART? Кто ещё пишет в этот UART?",
        ],
        steps: [
          {
            title: "Шаг 1. Диагноз: приоритетная инверсия по расписанию",
            text: "У TLM период 500 мс — самый короткий, но приоритет у неё самый низкий (1). Когда LOG (приоритет 2) начинает писать блок на SD и держать UART 700 мс, телеметрия вытесняется и ждёт. Это не «медленный железный» джиттер, а ошибка назначения приоритетов: редкая задача важнее частой.",
          },
          {
            title: "Шаг 2. Правило rate-monotonic",
            text: "Классическая дисциплина планирования периодических задач: чем короче период, тем выше приоритет. TLM (500 мс) — самый высокий из периодических, LOG (2000 мс) — низкий. CMD высокоприоритетна «по смыслу», но почти всегда спит на очереди команд, поэтому её приоритет между ними не мешает.",
          },
          {
            title: "Шаг 3. Исправление 1 — приоритеты и абсолютный период",
            text: "Меняем приоритеты местами и заменяем относительную задержку на абсолютную.",
            code: {
              caption: "Исправленный запуск и период",
              code: `xTaskCreate(telemetry_task, "TLM", 512, NULL, 3, NULL);  /* самый частый — наверх */
xTaskCreate(cmd_task,       "CMD", 512, NULL, 2, NULL);  /* спит на очереди — не мешает */
xTaskCreate(log_task,       "LOG", 512, NULL, 1, NULL);  /* редкая фоновая работа */

static void telemetry_task(void *arg) {
    TickType_t wake = xTaskGetTickCount();
    for (;;) {
        collect_and_send_tlm();
        vTaskDelayUntil(&wake, pdMS_TO_TICKS(500));  /* следующий слот фиксирован */
    }
}`,
              lang: "C · FreeRTOS",
            },
          },
          {
            title: "Шаг 4. Исправление 2 — мьютекс на UART",
            text: "Два писателя (TLM и LOG) делят один UART без синхронизации — это и гонка данных, и источник ожидания. Заводим мьютекс; наследование приоритета FreeRTOS не даст LOG «зависеть» над ресурсом дольше необходимого.",
            code: {
              caption: "Синхронизация доступа к UART",
              code: `static SemaphoreHandle_t uart_mutex;  /* создать до старта задач */

xSemaphoreTake(uart_mutex, portMAX_DELAY);
uart_write(frame, sizeof(frame));
xSemaphoreGive(uart_mutex);`,
              lang: "C · FreeRTOS",
            },
          },
          {
            title: "Шаг 5. Проверяем результат",
            text: "Теперь TLM вытесняет LOG в любой момент, метка времени кадра формируется в фиксированном тике, а запись в UART атомарна. Джиттер снижается с 300 мс до единиц миллисекунд — в пределах погрешности самого тика.",
          },
        ],
        answer:
          "Причина — нарушение rate-monotonic (частая задача с низким приоритетом) плюс относительная задержка vTaskDelay и несинхронизированный доступ к UART. Исправление: TLM=3, CMD=2, LOG=1; vTaskDelayUntil для фиксированного периода; мьютекс на UART.",
        pitfalls: [
          "Ставить приоритет «по важности для миссии», а не по периоду задачи — частая ошибка.",
          "Использовать vTaskDelay в периодических контурах: погрешность накапливается от цикла к циклу.",
          "Забывать мьютекс, когда на ресурс пишут больше одной задачи (даже «изредка»).",
        ],
      },
    },
  ],
};
