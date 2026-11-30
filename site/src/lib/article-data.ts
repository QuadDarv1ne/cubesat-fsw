// Данные интерактивной статьи «Бортовое ПО кубсатов»
// Источники: Nanosats Database (Kulu, IAC-24-B4.6A.13), открытая документация проектов

export const YEARLY_LAUNCHES = [
  { year: 2014, launched: 88 },
  { year: 2015, launched: 129 },
  { year: 2016, launched: 142 },
  { year: 2017, launched: 297 },
  { year: 2018, launched: 244 },
  { year: 2019, launched: 188 },
  { year: 2020, launched: 162 },
  { year: 2021, launched: 329 },
  { year: 2022, launched: 334 },
  { year: 2023, launched: 390 },
];

export const CUMULATIVE = (() => {
  let sum = 0;
  return YEARLY_LAUNCHES.map((d) => {
    sum += d.launched;
    return { year: d.year, total: sum };
  });
})();

export const TOTAL_2014_2023 = YEARLY_LAUNCHES.reduce((a, b) => a + b.launched, 0);

export const KEY_STATS = [
  { label: "Кубсатов запущено с 1998 г.", value: "3165", source: "nanosats.eu, 01.2026" },
  { label: "Наноспутников всего", value: "3417", source: "nanosats.eu, 01.2026" },
  { label: "Рекорд года — 2023", value: "390", source: "Kulu, IAC-24" },
  { label: "Прогноз на 2024–2029", value: "≈1900", source: "nanosats.eu" },
  { label: "Рынок 2025 → 2034", value: "$0,48 → 1,76 млрд", source: "IMARC Group" },
  { label: "Наноспутников за 2014–2023", value: String(TOTAL_2014_2023), source: "Kulu, IAC-24" },
];

export interface Platform {
  name: string;
  vendor: string;
  license: string;
  lang: string;
  heritage: string;
  color: string;
  scores: number[]; // [открытый код, полётная квалификация, переносимость, экосистема, готовые сервисы]
}

export const CRITERIA = [
  "Открытый код",
  "Полётная квалификация",
  "Переносимость",
  "Экосистема",
  "Готовые сервисы",
];

export const PLATFORMS: Platform[] = [
  {
    name: "NASA cFS",
    vendor: "NASA Goddard",
    license: "Apache 2.0",
    lang: "C",
    heritage: "Полётная эксплуатация в миссиях NASA",
    color: "#38BDF8",
    scores: [2, 2, 2, 2, 2],
  },
  {
    name: "F Prime (F')",
    vendor: "NASA JPL",
    license: "Apache 2.0",
    lang: "C++",
    heritage: "Марсовый вертолёт Ingenuity — 72 полёта",
    color: "#F59E0B",
    scores: [2, 2, 1, 1, 2],
  },
  {
    name: "KubOS",
    vendor: "Kubos",
    license: "Apache 2.0",
    lang: "Rust, высокоуровневые ЯП",
    heritage: "Демонстрации на малых аппаратах",
    color: "#34D399",
    scores: [2, 1, 1, 1, 1],
  },
  {
    name: "FreeRTOS / Zephyr",
    vendor: "Amazon / Zephyr Project",
    license: "MIT / Apache 2.0",
    lang: "C",
    heritage: "Основа ПО множества малых аппаратов",
    color: "#A78BFA",
    scores: [2, 1, 2, 2, 0],
  },
];

export const SUBSYSTEMS = [
  {
    code: "OBC",
    name: "Бортовой компьютер",
    tasks: "Диспетчеризация задач, планирование режимов, сбор телеметрии, исполнение команд, FDIR-логика",
    io: "CAN/UART, SD-накопитель, сторожевой таймер",
  },
  {
    code: "EPS",
    name: "Электропитание",
    tasks: "Балансировка энергии, защита АКБ, профили потребления, отключение нагрузок",
    io: "I²C/SPI, телеметрия токов и напряжений",
  },
  {
    code: "ADCS",
    name: "Ориентация и стабилизация",
    tasks: "Определение ориентации, алгоритмы B-dot, управление маховиками и катушками",
    io: "Магнитометры, солнечные датчики, гироскопы",
  },
  {
    code: "COM",
    name: "Связь",
    tasks: "Приём команд, передача телеметрии, аварийный бикон при потере ориентации",
    io: "UHF/VHF/S-band, AX.25/CSP",
  },
  {
    code: "PL",
    name: "Полезная нагрузка",
    tasks: "Сбор данных приборов, буферизация, первичная обработка и сжатие",
    io: "SPI/UART/аналоговые входы",
  },
];

export const CSP_CODE = `#include <csp/csp.h>

/* Приём телеметрии подсистем по шине CAN (libcsp) */
csp_socket_t *sock = csp_socket(CSP_SO_RDPREQ);   // надёжная доставка (RDP)
csp_bind(sock, CSP_ANY);                          // привязка ко всем портам
csp_listen(sock, 5);                              // очередь прослушивания

while (1) {
    csp_conn_t *conn = csp_accept(sock, CSP_MAX_TIMEOUT);
    if (!conn) continue;
    csp_packet_t *packet = csp_read(conn, 100);
    if (packet) {
        /* пакет телеметрии: адрес узла и порт берутся из 32-битного
           заголовка CSP, данные передаются в приложение */
        telemetry_handle(packet);
        csp_buffer_free(packet);
    }
    csp_close(conn);
}`;

export const CFS_CODE = `/* Типичное приложение NASA cFS: публикация телеметрии на шину SB */
#include <cfe/cfe_error.h>
#include <cfe/cfe_sb_api.h>
#include <osapi.h>

void Sample_AppMain(void) {
    uint32 run_status = 1;

    CFE_ES_RegisterApp();                                  // регистрация в cFE
    CFE_SB_CreatePipe(&TelemetryPipe, PIPE_DEPTH, "SAMPLE");

    while (CFE_ES_RunLoop(&run_status)) {
        /* сбор данных датчиков и упаковка телеметрии */
        CFE_SB_InitMsg(&Tlm, SAMPLE_TLM_MID, sizeof(Tlm), TRUE);
        CFE_SB_TimeStampMsg((CFE_SB_Msg_t *) &Tlm);
        CFE_SB_SendMsg((CFE_SB_Msg_t *) &Tlm);             // публикация в шину
        OS_TaskDelay(1000);                                // период 1 с
    }
}`;

export const REFERENCES: { id: string; text: string; url?: string; doi?: string }[] = [
  { id: "[1]", text: "Heidt H., Puig-Suari J., Moore A. S., Nakasuka S., Twiggs R. J. CubeSat: A New Generation of Picosatellite for Education and Industry Low-Cost Space Experimentation // 14th AIAA/USU Conference on Small Satellites. Logan, 2000. SSC00-V-5." },
  { id: "[2]", text: "Kulu E. CubeSats & Nanosatellites — 2024 Statistics, Forecast and Reliability // 75th IAC. Milan, 2024. IAC-24-B4.6A.13.", url: "https://www.nanosats.eu/assets/CubeSats-Nanosatellites-2024_ErikKulu_IAC2024.pdf" },
  { id: "[3]", text: "Kulu E. Nanosatellite Launch Forecasts — Track Record and Latest Prediction // 36th AIAA/USU Conference on Small Satellites. Logan, 2022.", url: "https://digitalcommons.usu.edu/cgi/viewcontent.cgi?article=5166&context=smallsat" },
  { id: "[4]", text: "Miranda D. J. F., Ferreira M., Kucinskis F., McComas D. A Comparative Survey on Flight Software Frameworks for «New Space» Nanosatellite Missions // Journal of Aerospace Technology and Management. 2019. Vol. 11. e4619.", doi: "10.5028/jatm.v11.1081" },
  { id: "[5]", text: "Bocchino R. L., Canham T. K., Watney G. J., Reder L. J., Levison J. W. F Prime: An Open-Source Framework for Small-Scale Flight Software Systems // 32nd AIAA/USU Conference on Small Satellites. Logan, 2018.", url: "https://s3vi.ndc.nasa.gov/ssri-kb/static/resources/CL18-2993.pdf" },
  { id: "[6]", text: "Canham T. K. The Mars Ingenuity Helicopter — A Victory for Open-Source Software. JPL, NASA, 2022. NTRS 20230005509.", url: "https://ntrs.nasa.gov/citations/20230005509" },
  { id: "[7]", text: "McComas D., Padilla J., Volpe M. et al. The Core Flight System (cFS) Community: Providing Low Cost Solutions for Small Spacecraft. NASA, 2016. NTRS 20160010300.", url: "https://ntrs.nasa.gov/citations/20160010300" },
  { id: "[8]", text: "Eshaq M. et al. CubeSat Flight Software: Insights and a Case Study // Journal of Spacecraft and Rockets. 2025.", doi: "10.2514/1.A35882" },
  { id: "[9]", text: "Wu Q. et al. Porting NASA cFS Flight Software Framework to Safety Microcontroller // Electronics. 2026. Vol. 15, No. 5. 1020.", doi: "10.3390/electronics15051020" },
  { id: "[10]", text: "Lagadrillière P.-A. et al. Confronting or Linking CSP and CCSDS? // 37th AIAA/USU Conference on Small Satellites. Logan, 2023. SSC23-P3-20.", url: "https://digitalcommons.usu.edu/cgi/viewcontent.cgi?article=5699&context=smallsat" },
  { id: "[11]", text: "libcsp — Cubesat Space Protocol: открытая реализация протокола // GitHub.", url: "https://github.com/libcsp/libcsp" },
  { id: "[12]", text: "Smart Small Satellites: Design, Modelling and Development // ICSS 2022. Singapore: Springer, 2023. ISBN 978-981-19-7198-3.", doi: "10.1007/978-981-19-7198-3" },
  { id: "[13]", text: "ESA Space Debris Office. ESA's Space Environment Report 2024. ESA, 2024.", url: "https://www.esa.int/articles/esa-space-environment-report-2024" },
  { id: "[14]", text: "State-of-the-Art Small Spacecraft Technology. NASA, 2024.", url: "https://www.nasa.gov/wp-content/uploads/2025/02/soa-2024.pdf" },
  { id: "[15]", text: "IMARC Group. CubeSat Market Size, Share and Industry Analysis, 2025–2034. IMARC, 2025.", url: "https://www.imarcgroup.com/cubesat-market" },
];
