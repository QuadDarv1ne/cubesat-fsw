import type { CourseModule } from "./types";

export const FPRIME_XML_CODE = `<!-- F Prime: описание компонента EPS (упрощено) -->
<component name="EPS" kind="passive" namespace="CubeRex">
  <ports>
    <port name="cmd"  type="Fw::Cmd"  role="Fw::CmdIn"/>   <!-- команды от диспетчера -->
    <port name="tlm"  type="Fw::Tlm"  role="Fw::Tlm"/>     <!-- телеметрия в GDS -->
  </ports>
  <commands>
    <command name="REQUEST_STATUS" opcode="0x01" kind="sync"/>
  </commands>
  <telemetry>
    <channel name="SoC"       id="0"  data_type="F32" units="percent"/>
    <channel name="BusVoltage" id="1" data_type="F32" units="volts"/>
  </telemetry>
</component>`;

export const FPRIME_CPP_CODE = `// Сгенерированный каркас + наша реализация: CubeRex::EPS
void EPS :: commandHandler(FwOpcodeType opCode, U32 cmdSeq) {
    switch (opCode) {
        case OPCODE_REQUEST_STATUS: {
            // опросить реальные значения с шины EPS
            F32 soc = m_driver->readSoC();
            F32 v   = m_driver->readBusVoltage();

            this->tlmWrite_SoC(soc);            // канал телеметрии SoC
            this->tlmWrite_BusVoltage(v);       // канал BusVoltage
            this->log_ACTIVITY_LO_StatusSent(soc, v);

            this->cmdResponse_out(opCode, cmdSeq, Fw::CmdResponse::OK);
            break;
        }
        default:
            this->cmdResponse_out(opCode, cmdSeq, Fw::CmdResponse::INVALID_OPCODE);
    }
}`;

// Модуль 6. F Prime и выбор платформы
export const MODULE_6: CourseModule = {
  id: "m6",
  no: 6,
  title: "F Prime и выбор платформы",
  summary: "Компонентная модель JPL, кодогенерация из XML и правила выбора фреймворка.",
  lessons: [
    {
      id: "6-1",
      title: "F Prime: компоненты и кодогенерация",
      kind: "theory",
      minutes: 10,
      summary: "Как JPL строит полётное ПО для марсовых вертолётов из типизированных компонентов.",
      blocks: [
        {
          kind: "p",
          text: "**F Prime (F')** — фреймворк бортового ПО лаборатории Jet Propulsion Laboratory (NASA JPL), открытый с 2017 года. Его полётная биография уникальна для открытых платформ: **марсовый вертолёт Ingenuity выполнил 72 полёта на F Prime** — это высшая «квалификация», которую может получить бортовое ПО.",
        },
        {
          kind: "p",
          text: "Ключевое отличие от cFS — **компонентная модель с типизированными портами**. Компонент описывается декларативно в XML: порты входа/выхода, команды, каналы телеметрии, события, параметры. Генератор превращает описание в каркас на C++ с интерфейсами и очередями, а вы пишете только внутреннюю логику в подготовленных методах.",
        },
        { kind: "code", caption: "F Prime · описание компонента EPS", code: FPRIME_XML_CODE, lang: "XML · F Prime" },
        { kind: "code", caption: "F Prime · обработчик команды", code: FPRIME_CPP_CODE, lang: "C++ · F Prime" },
        {
          kind: "list",
          items: [
            "**Типобезопасность.** Порты строго типизированы на этапе генерации — «отправить не то» в порт невозможно, компилятор не пропустит.",
            "**GDS из коробки.** Ground Data System автоматически строит словари команд и телеметрии, Web-интерфейс для тестов и интеграционную среду.",
            "**Модель вместо кода.** Топология соединений компонентов задаётся отдельно (случаи Deployment): как OBC-компоненты связаны, видно одним взглядом.",
            "**C++ с контролем ресурсов.** Без динамической памяти после инициализации, детерминированные очереди — те же требования реального времени.",
          ],
        },
        {
          kind: "callout",
          tone: "info",
          title: "cFS или F Prime?",
          text: "cFS — C, приложения и Software Bus, минимальные требования к ОЗУ, огромная практика больших миссий. F Prime — C++, компоненты и типизированные порты, кодогенерация, дружелюбная наземная часть, доказанность Ingenuity. Для 1–3U с 256 КБ ОЗУ реалистичнее cFS; когда важна скорость разработки команды и строгая модель — F Prime.",
        },
      ],
    },
    {
      id: "6-2",
      title: "Сравнение платформ и выбор",
      kind: "theory",
      minutes: 9,
      summary: "Радар критериев, карточки платформ и практические правила выбора.",
      blocks: [
        {
          kind: "p",
          text: "Соберём платформы курса на одной диаграмме. Оценки по трёхуровневой шкале (да / частично / нет) сведены из открытой документации проектов и обзора Miranda et al. (JATM, 2019).",
        },
        { kind: "radar" },
        { kind: "platforms" },
        {
          kind: "table",
          head: ["Ситуация миссии", "Разумный выбор", "Обоснование"],
          rows: [
            ["1–3U, OBC на Cortex-M, 256 КБ ОЗУ", "FreeRTOS + libcsp + свой каркас", "Минимальный след, полный контроль"],
            ["Университетская команда, важна быстрая отладка с Земли", "NASA cFS", "Богатая практика, SB, EVS, утилиты cFS-GroundSystem"],
            ["Малый аппарат со сложной полезной нагрузкой", "F Prime", "Компоненты, кодогенерация, GDS"],
            ["Много однотипных аппаратов в группировке", "cFS + CI/CD и автоматизация", "Тиражирование и обновления «стадом»"],
            ["Полезная нагрузка с BLE/LoRa и переносимостью", "Zephyr", "Готовые драйверы и стеки протоколов"],
          ],
        },
        {
          kind: "callout",
          tone: "key",
          title: "Итог модуля",
          text: "«Лучшего» фреймворка нет: выбор определяется ресурсами борта, составом команды и стадией миссии. Общий знаменатель всех платформ один — дисциплина: типовой каркас приложений, шина сообщений, телеметрия как продукт первой важности.",
        },
      ],
    },
  ],
};
