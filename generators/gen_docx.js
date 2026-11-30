// -*- coding: utf-8 -*-
// Генерация журнальной статьи DOCX: «Бортовое программное обеспечение кубсатов»
// Формат по образцу: УДК, заголовок, автор/ORCID, аннотация, ключевые слова,
// разделы, трёхлинейные таблицы, рисунки, список литературы с DOI/ISBN.
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  ImageRun, Header, Footer, PageNumber, AlignmentType, HeadingLevel,
  WidthType, BorderStyle, ShadingType,
} = require("docx");
const fs = require("fs");
const { imageSize: sizeOf } = require("image-size");

const path = require("path");
// Пути привязаны к папке скрипта; выходной файл можно переопределить аргументом:
//   node gen_docx.js ../article/Моя_статья.docx
const ASSETS = path.join(__dirname, "assets");
const OUTPUT = process.argv[2] || path.join(__dirname, "..", "article", "Дуплей_Бортовое_ПО_кубсатов.docx");

const FONT = "Times New Roman";
const LINE = 360; // 1.5 интервала (академическая сцена)
const INDENT = 709; // 1,25 см — красная строка

// ---------- помощники ----------
function body(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { firstLine: INDENT },
    spacing: { line: LINE, after: opts.after ?? 0 },
    children: [new TextRun({ text, size: 24, font: FONT, color: "000000" })],
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.CENTER,
    spacing: { before: 320, after: 200, line: LINE },
    children: [new TextRun({ text, bold: true, size: 28, font: FONT, color: "000000" })],
  });
}

const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };

function cell(text, { bold = false, align = AlignmentType.LEFT, width, headerBottom = false } = {}) {
  const borders = headerBottom
    ? { bottom: { style: BorderStyle.SINGLE, size: 2, color: "000000" }, top: NB, left: NB, right: NB }
    : { top: NB, bottom: NB, left: NB, right: NB };
  return new TableCell({
    borders,
    width: { size: width, type: WidthType.PERCENTAGE },
    margins: { top: 60, bottom: 60, left: 120, right: 120 },
    children: [new Paragraph({
      alignment: align,
      spacing: { line: 300 },
      children: [new TextRun({ text, bold, size: 22, font: FONT, color: "000000" })],
    })],
  });
}

// Трёхлинейная таблица (академический стандарт)
function threeLineTable(headers, rows, widths, aligns) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
      left: NB, right: NB, insideHorizontal: NB, insideVertical: NB,
    },
    rows: [
      new TableRow({
        tableHeader: true, cantSplit: true,
        children: headers.map((t, i) => cell(t, { bold: true, align: AlignmentType.CENTER, width: widths[i], headerBottom: true })),
      }),
      ...rows.map(r => new TableRow({
        cantSplit: true,
        children: r.map((t, i) => cell(t, { align: aligns[i], width: widths[i] })),
      })),
    ],
  });
}

function tableCaption(text) {
  return new Paragraph({
    keepNext: true,
    alignment: AlignmentType.CENTER,
    spacing: { before: 240, after: 120, line: LINE },
    children: [new TextRun({ text, size: 24, font: FONT, color: "000000" })],
  });
}

function figure(file, displayWidth, caption) {
  const buf = fs.readFileSync(`${ASSETS}/${file}`);
  const dims = sizeOf(buf);
  const h = Math.round(displayWidth * (dims.height / dims.width));
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      keepNext: true,
      spacing: { before: 240, after: 80 },
      children: [new ImageRun({ data: buf, transformation: { width: displayWidth, height: h }, type: "png" })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240, line: LINE },
      children: [new TextRun({ text: caption, size: 24, font: FONT, color: "000000" })],
    }),
  ];
}

function refEntry(text) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    indent: { left: 425, hanging: 425 },
    spacing: { line: LINE, after: 40 },
    children: [new TextRun({ text, size: 24, font: FONT, color: "000000" })],
  });
}

// ---------- таблица 1: проценты считаются кодом ----------
const t1years = [2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023];
const t1vals = [88, 129, 142, 297, 244, 188, 162, 329, 334, 390];
const t1rows = t1years.map((y, i) => {
  const pct = i === 0 ? "—" : (((t1vals[i] / t1vals[i - 1]) - 1) * 100).toFixed(1).replace(".", ",");
  return [String(y), String(t1vals[i]), pct];
});
const t1total = String(t1vals.reduce((a, b) => a + b, 0));
t1rows.push(["Всего за 2014–2023 гг.", t1total, "—"]);

// ---------- содержимое ----------
const children = [];

// УДК
children.push(new Paragraph({
  alignment: AlignmentType.LEFT,
  spacing: { after: 240, line: LINE },
  children: [new TextRun({ text: "УДК 629.78:004.4", size: 24, font: FONT, color: "000000" })],
}));

// Заголовок
for (const line of ["БОРТОВОЕ ПРОГРАММНОЕ ОБЕСПЕЧЕНИЕ КУБСАТОВ:", "АРХИТЕКТУРА, ПЛАТФОРМЫ И ПРОТОКОЛЫ"]) {
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { line: Math.ceil(14 * 23), lineRule: "atLeast", after: 60 },
    children: [new TextRun({ text: line, bold: true, size: 28, font: FONT, color: "000000" })],
  }));
}

// Автор
children.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { before: 160, after: 120, line: LINE },
  children: [new TextRun({ text: "Дуплей М. И.¹", size: 24, font: FONT, color: "000000" })],
}));
children.push(new Paragraph({
  alignment: AlignmentType.JUSTIFIED,
  indent: { left: 1417, right: 1417 },
  spacing: { after: 240, line: LINE },
  children: [new TextRun({
    text: "¹Дуплей Максим Игоревич, старший преподаватель кафедры естественно-научных и технических дисциплин, методист ЧОУ ВО «Академия управления и производства», г. Москва, Россия, Email: maksimqwe42@mail.ru, ORCID: 0009-0007-7605-539X",
    size: 22, font: FONT, color: "000000",
  })],
}));

// Аннотация
children.push(new Paragraph({
  alignment: AlignmentType.CENTER,
  spacing: { before: 120, after: 120, line: LINE },
  children: [new TextRun({ text: "Аннотация", bold: true, size: 24, font: FONT, color: "000000" })],
}));
children.push(body("В статье рассматриваются архитектура и программные платформы бортового программного обеспечения кубсатов — малых космических аппаратов формата CubeSat, составляющих основную долю наноспутников. По открытым данным базы Nanosats Database проанализирована динамика запусков за 2014–2023 гг.: число аппаратов, выводимых на орбиту, выросло с 88 до 390 в год, что повышает требования к повторно используемому и надёжному полётному ПО. Систематизированы функции подсистем бортового комплекса (OBC, EPS, ADCS, COM) и сетевой протокол CubeSat Space Protocol. Проведено сравнение открытых платформ полётного программного обеспечения — NASA cFS, F Prime, KubOS и ОС реального времени FreeRTOS и Zephyr — по критериям открытости, полётной квалификации, переносимости и готовности сервисов. Показано, что открытые фреймворки NASA снижают стоимость и сроки разработки бортового ПО и фактически формируют отраслевой стандарт программной архитектуры малых космических аппаратов."));
children.push(new Paragraph({
  alignment: AlignmentType.JUSTIFIED,
  spacing: { before: 120, line: LINE },
  children: [
    new TextRun({ text: "Ключевые слова: ", bold: true, size: 24, font: FONT, color: "000000" }),
    new TextRun({ text: "кубсат, наноспутник, малый космический аппарат, бортовое программное обеспечение, NASA cFS, F Prime, KubOS, FreeRTOS, Zephyr, CubeSat Space Protocol.", size: 24, font: FONT, color: "000000" }),
  ],
}));

// ВВЕДЕНИЕ
children.push(h1("ВВЕДЕНИЕ"));
children.push(body("Стандарт CubeSat был предложен в 1999 г. Джорди Пуиг-Суари (Калифорнийский политехнический университет) и Робом Твиггсом (Стэнфордский университет) как учебная спецификация, снижающая стоимость и сроки создания спутника за счёт унификации габаритов, массы и интерфейсов [1]. Первые аппараты были выведены на орбиту в 2003 г., и с тех пор кубсаты прошли путь от университетских экспериментов до инструмента коммерческих группировок, технологической отработки компонентов и межпланетных миссий."));
children.push(body("Ключевой особенностью класса является асимметрия между простотой аппаратной платформы и сложностью полётного программного обеспечения: как отмечают Д. Миранда и соавторы, сложность бортового ПО не пропорциональна объёму спутника и образует основной барьер входа для новых участников наноспутникового рынка [4]. Аппаратура кубсата в значительной мере стандартизована и строится на коммерческих компонентах, поэтому функциональность миссии, отказоустойчивость и автономность определяются именно программным обеспечением."));
children.push(body("Для малых команд, которым типичен короткий цикл разработки, создание полётного ПО «с нуля» рискованно и дорого. Ответом отрасли стало формирование открытых фреймворков — NASA cFS, F Prime, KubOS — и легковесных ОС реального времени FreeRTOS и Zephyr, что позволяет переиспользовать проверенные архитектурные решения."));
children.push(body("Цель работы — систематизация архитектуры бортового программного обеспечения кубсатов и сравнительный анализ открытых платформ полётного ПО. Задачи: анализ статистики запусков, описание типовой архитектуры бортового комплекса и протокола CubeSat Space Protocol, сравнение программных платформ и выявление тенденций развития. Методология — обзор открытых статистических баз данных и проектной документации, сравнительный анализ по критериям, предложенным в обзоре [4]."));

// Раздел 1
children.push(h1("1. Кубсаты как класс малых космических аппаратов и динамика запусков"));
children.push(body("Базовый форм-фактор 1U — куб со стороной 10 см и массой не более 1,33 кг; распространены также конфигурации 1,5U, 2U, 3U и старшие 6U–16U. Наиболее востребованным остаётся формат 3U: по данным Nanosats Database, запущенных аппаратов 3U более 1300, и они составляют основную долю наноспутников [2]. Стандартизация позволила создать рынок готовых подсистем и услуг запуска, при котором спутник собирается из коммерческих компонентов за месяцы, а не годы."));
children.push(body("Динамика запусков демонстрирует устойчивый рост с флуктуациями (таблица №1, рисунок 1). После рекордного 2017 г. (297 наноспутников) последовали три года снижения, а с 2021 г. установлены новые рекорды: 329 аппаратов в 2021 г., 334 — в 2022 г. и 390 — в 2023 г. [2]."));
children.push(tableCaption("Таблица №1 — Запуски наноспутников в 2014–2023 гг. по данным Nanosats Database [2]"));
children.push(threeLineTable(
  ["Год", "Запущено наноспутников, шт.", "Изменение к предыдущему году, %"],
  t1rows,
  [30, 40, 30],
  [AlignmentType.CENTER, AlignmentType.CENTER, AlignmentType.CENTER],
));
children.push(...figure("fig1_dynamics.png", 500, "Рисунок 1 — Динамика запусков наноспутников в 2014–2023 гг. (составлено по данным [2])"));
children.push(body("Накопленные показатели подтверждают переход класса в стадию массового применения: первая тысяча запущенных кубсатов набиралась почти шестнадцать лет (2003–2018 гг.), вторая — примерно за четыре года, и рубеж 2500 кубсатов был достигнут к середине 2024 г. с суммарной массой около 11 т и суммарным объёмом около 7378U [2]. В 2023 г. примерно 75 % наноспутников выводились ракетой Falcon-9, что отражает переход отрасли на сериальную попутную доставку [2]. По состоянию на начало 2026 г. база Nanosats Database учитывает 3417 запущенных наноспутников, из которых 3165 — кубсаты; в разработке с планами запуска на 2024–2029 гг. заявлено около 1900 аппаратов [2]."));
children.push(body("Рынок подтверждает ту же траекторию: по оценке IMARC Group, объём мирового рынка кубсатов вырос с 482,1 млн долл. США в 2025 г. и достигнет, по прогнозу, 1756,1 млн долл. к 2034 г., что соответствует среднегодовому темпу роста около 17,5 % [15]. Одновременно, как отмечает ЕКА в отчёте о космической среде, 2023 г. стал рекордным по общему числу запущенных спутников всех классов [13]. Для разработчиков бортового ПО эти цифры означают серийность и разнообразие заказов: типовая команда проекта сокращается, сроки сжимаются, а цена ошибки растёт, поэтому повторное использование проверенного ПО становится не альтернативой, а отраслевой нормой."));

// Раздел 2
children.push(h1("2. Архитектура бортового программного обеспечения"));
children.push(body("Типовой кубсат строится по распределённой схеме: центральный бортовой компьютер (OBC, On-Board Computer) координирует работу контроллеров подсистем — электропитания (EPS, Electrical Power System), ориентации и стабилизации (ADCS, Attitude Determination and Control System), связи (COM, Communication) и полезной нагрузки — соединённых шинами CAN, UART или SpaceWire (рисунок 2). Каждая подсистема имеет собственный микроконтроллер с локальным ПО, что обеспечивает деградацию функций при отказе отдельного узла."));
children.push(body("Функции бортового ПО по подсистемам систематизированы в таблице №2. Централизованные задачи OBC — планирование режимов, сбор и хранение телеметрии, обработка команд, контроль целостности и переход в безопасный режим при аномалиях; подсистемные контроллеры выполняют локальные контуры управления и отвечают на запросы центрального узла."));
children.push(tableCaption("Таблица №2 — Задачи бортового ПО по подсистемам кубсата"));
children.push(threeLineTable(
  ["Подсистема", "Задачи бортового ПО", "Типичные интерфейсы и данные"],
  [
    ["OBC", "Диспетчеризация задач, планирование режимов полёта, сбор и буферизация телеметрии, исполнение команд, контроль целостности и FDIR-логика", "Шины CAN/UART, файловая система на SD-накопителе, сторожевой таймер"],
    ["EPS", "Балансировка энергии, контроль заряда и защиты АКБ, профили потребления, отключение нагрузок при разряде", "I²C/SPI, телеметрия напряжений и токов, управление переключателями"],
    ["ADCS", "Определение и стабилизация ориентации, алгоритмы B-dot и управление маховиками, расцепление и режимы наведения", "Магнитометры, солнечные датчики, гироскопы, ШИМ-управление катушками"],
    ["COM", "Приём и исполнение командных пакетов, упаковка и передача телеметрии, ведение аварийного бикона при потере ориентации", "UHF/VHF/S-band приёмопередатчик, протокол AX.25/CSP"],
    ["Полезная нагрузка", "Сбор данных приборов, буферизация, первичная обработка и сжатие, контроль состояния", "SPI/UART/аналоговые входы, отгрузка данных в OBC"],
  ],
  [18, 47, 35],
  [AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT],
));
children.push(...figure("fig2_arch.png", 560, "Рисунок 2 — Архитектура бортового ПО кубсата (составлено по [4; 10; 11])"));
children.push(body("Программная организация образует три слоя. Нижний слой — ОС реального времени (FreeRTOS, Zephyr), предоставляющая планировщик задач, очереди сообщений и таймеры на микроконтроллере с объёмом памяти в единицы мегабайт. Средний слой — фреймворк полётного ПО (cFS, F Prime, KubOS), задающий компонентную модель, шину сообщений и типовые сервисы. Верхний слой образуют прикладные задачи миссии. Такое разделение позволяет переносить прикладное ПО между аппаратными платформами, заменяя лишь драйверы и слой абстракции операционной системы."));
children.push(body("Межузловой обмен в кубсатах чаще всего реализует CubeSat Space Protocol (CSP) — компактный сетевой протокол с 32-битным заголовком, поддерживающий адресацию узлов и портов, TCP- и UDP-подобные транспортные семантики и маршрутизацию между физическими шинами [11]. Открытая реализация libcsp используется в ряде миссий и инструментальных средств; вопросам сопряжения CSP со стандартным пакетом протоколов CCSDS посвящён отдельный анализ конференции SmallSat [10]. CSP экономен по памяти, однако не содержит встроенных средств криптографической защиты, что порождает развитие надстроек безопасности — направление, активно обсуждаемое в литературе по малым аппаратам [10]."));
children.push(body("К специфическим требованиям бортового ПО кубсата относятся детерминированное реальное время, устойчивость к сбоям памяти (периодические проверки целостности, резервирование критических данных), обязательный сторожевой таймер, конечные автоматы режимов с гарантированным переходом в безопасный режим (safe mode) и экономия энергопотребления. Перечисленные требования формулируются одинаково для университетских и коммерческих проектов, поэтому единая архитектурная основа ПО имеет прямую экономическую ценность."));

// Раздел 3
children.push(h1("3. Программные платформы полётного ПО: cFS, F Prime, KubOS, RTOS"));
children.push(body("NASA core Flight System (cFS) — наиболее зрелая открытая платформа полётного ПО. Архитектура разделяется на ядро cFE (core Flight Executive) с сервисами исполнения, абстракцию операционных систем OSAL и набор независимых приложений с типизированными интерфейсами. Компоненты обмениваются сообщениями через программную шину, что допускает добавление и удаление приложений без переработки ядра. cFS эксплуатируется в полёте в миссиях NASA, распространяется по лицензии Apache 2.0 и поддерживается сообществом разработчиков, что документировано в обзорах NASA [7]. Опыт портирования cFS на ОС реального времени FreeRTOS и защищённые микроконтроллеры серии TMS570 показывает переносимость платформы на сертифицируемые аппаратные классы [9]."));
children.push(body("F Prime (F') — фреймворк Лаборатории реактивного движения NASA, написанный на C++. В его основе лежит компонентная модель с активными, пассивными и очередными компонентами, связываемыми портами; из XML-описаний генерируется код и интерфейсная документация, а наземный комплекс GDS обеспечивает командование и телеметрию. Наиболее известное применение F Prime — марсовый вертолёт Ingenuity: фреймворк обеспечил управление аппаратом, выполнившим 72 полёта в атмосфере Марса, что стало показательным доказательством зрелости открытого кода для ответственных миссий [5; 6]."));
children.push(body("KubOS — открытая платформа компании Kubos, ориентированная на малые команды и короткие циклы разработки: она предоставляет готовые сервисы, высокоуровневые языки интеграции и упрощённую модель развёртывания приложений на бортовых компьютерах [4]. Платформа KubOS занимает нишу между «сырыми» RTOS-решениями и тяжёлыми фреймворками NASA, однако уступает им по зрелости сообщества и полётной истории."));
children.push(body("Слой ОС реального времени образуют FreeRTOS — компактное ядро с лицензией MIT, де-факто стандарт для микроконтроллеров, и Zephyr — ОС под эгидой Linux Foundation с лицензией Apache 2.0, широкой поддержкой отладочных плат и подсистемой безопасности. Обе ОС не предоставляют компонентной модели полётного уровня, поэтому типовое решение — сочетание RTOS с одним из фреймворков [4]."));
children.push(body("Сравнение платформ по ключевым критериям приведено в таблице №3, качественная оценка — на рисунке 3. В обзоре [4] именно cFS признан наиболее соответствующим референсной наноспутниковой миссии по совокупности критериев «New Space»: зрелость, стоимость, открытость и переносимость."));
children.push(tableCaption("Таблица №3 — Сравнение открытых платформ бортового ПО малых космических аппаратов"));
children.push(threeLineTable(
  ["Платформа", "Разработчик", "Лицензия", "Язык", "Архитектурные особенности", "Полётная квалификация"],
  [
    ["NASA cFS", "NASA Goddard", "Apache 2.0", "C", "Ядро cFE, слой OSAL, независимые приложения, программная шина сообщений", "Полётная эксплуатация в миссиях NASA [7]"],
    ["F Prime", "NASA JPL", "Apache 2.0", "C++", "Компонентная модель (активные/пассивные компоненты, порты), генерация кода, GDS", "Марсовый вертолёт Ingenuity, 72 полёта [5; 6]"],
    ["KubOS", "Kubos", "Apache 2.0", "Rust и высокоуровневые языки", "Сервис-ориентированная платформа для малых команд", "Демонстрации на малых аппаратах [4]"],
    ["FreeRTOS / Zephyr", "Amazon / Zephyr Project", "MIT / Apache 2.0", "C", "Ядра ОСРВ: планировщик, очереди, таймеры; без полётной компонентной модели", "Основа ПО множества малых аппаратов [4]"],
  ],
  [16, 15, 13, 13, 24, 19],
  [AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT, AlignmentType.LEFT],
));
children.push(...figure("fig3_platforms.png", 500, "Рисунок 3 — Качественная оценка платформ по критериям обзора [4] (0 — нет, 1 — частично, 2 — да)"));
children.push(body("Сопоставление показывает взаимодополняемость решений: RTOS отвечает за реальное время и аппаратные ресурсы, фреймворк — за компонентную организацию и типовые сервисы, а выбор конкретной платформы определяется опытом команды, требованиями надёжности и ограничениями аппаратуры. Для миссий с высокими требованиями к надёжности предпочтительны cFS или F Prime с полётной историей; для учебных и технологических аппаратов разумным компромиссом остаётся связка Zephyr или FreeRTOS с лёгким собственным прикладным слоем."));

// Раздел 4
children.push(h1("4. Тенденции и перспективы"));
children.push(body("Первая тенденция — закрепление открытого кода как отраслевой нормы. Открытые лицензии NASA на cFS и F Prime позволили университетам и стартапам применять те же архитектуры, что и флагманские миссии, а сообщества формируют общий фонд проверенных компонентов [7]. Следствием становится сдвиг инженерной работы с разработки базовых сервисов на интеграцию и верификацию прикладных задач."));
children.push(body("Вторая тенденция — стандартизация межбортовых сетей. Сопоставление CSP и CCSDS демонстрирует взаимодополняемость: CSP закрывает потребности узлов кубсата, CCSDS — совместимость с наземным сегментом и крупными миссиями; обсуждаются гибридные стеки [10]. Параллельно решается задача киберустойчивости, поскольку базовый CSP не содержит средств аутентификации и шифрования."));
children.push(body("Третья тенденция — перенос открытых платформ на сертифицируемые аппаратные платформы: портирование cFS на защищённый микроконтроллер TMS570 с ядром FreeRTOS расширяет применимость платформы в критических контурах [9]. Четвёртая — рост бортовой автономии: обработка данных на борту, автономные режимы диагностики и планирования, предпосылки для встраивания алгоритмов машинного обучения в контуры управления малых аппаратов [14]."));
children.push(body("Наконец, рост рынка [15] и переход к многолетним группировкам повышают требования к сопровождению ПО в течение срока службы: обновления по радиоканалу, конфигурирование, тестирование на модели. Зрелость инструментария непрерывной интеграции и наземных комплексов становится таким же конкурентным фактором, как и бортовая архитектура."));

// Заключение
children.push(h1("ЗАКЛЮЧЕНИЕ"));
children.push(body("Проведённый анализ позволяет сформулировать следующие выводы. Стандарт CubeSat сформировал массовый класс космических аппаратов: за 2014–2023 гг. количество запускаемых наноспутников выросло с 88 до 390 в год, совокупно запущено более 3100 кубсатов, и отрасль перешла от единичных экспериментов к серийным группировкам."));
children.push(body("Бортовое программное обеспечение кубсата образует трёхслойную архитектуру — ОС реального времени, фреймворк полётного ПО, прикладные задачи — с межузловым обменом на базе протокола CSP. Именно программная организация, а не аппаратная платформа, определяет функциональность, надёжность и стоимость миссии."));
children.push(body("Открытые платформы NASA cFS и F Prime продемонстрировали полётную зрелость — от низкоорбитальных аппаратов до марсового вертолёта Ingenuity — и по совокупности критериев открытости, переносимости и готовности сервисов превосходят альтернативы, что делает их рациональным выбором для большинства новых проектов. Перспективными направлениями исследований остаются сопряжение CSP и CCSDS, средства киберустойчивости бортовых сетей, перенос открытых фреймворков на сертифицируемые аппаратные платформы и методы верификации компонентных моделей полётного ПО."));

// Список литературы
children.push(h1("СПИСОК ЛИТЕРАТУРЫ"));
const refs = [
  "[1] Heidt H., Puig-Suari J., Moore A. S., Nakasuka S., Twiggs R. J. CubeSat: A New Generation of Picosatellite for Education and Industry Low-Cost Space Experimentation // Proceedings of the 14th Annual AIAA/USU Conference on Small Satellites. Logan, USA, 2000. Paper SSC00-V-5.",
  "[2] Kulu E. CubeSats & Nanosatellites — 2024 Statistics, Forecast and Reliability // Proceedings of the 75th International Astronautical Congress (IAC 2024). Milan, 2024. Paper IAC-24-B4.6A.13. URL: https://www.nanosats.eu/assets/CubeSats-Nanosatellites-2024_ErikKulu_IAC2024.pdf (дата обращения: 29.11.2026).",
  "[3] Kulu E. Nanosatellite Launch Forecasts — Track Record and Latest Prediction // Proceedings of the 36th Annual AIAA/USU Conference on Small Satellites. Logan, USA, 2022. URL: https://digitalcommons.usu.edu/cgi/viewcontent.cgi?article=5166&context=smallsat (дата обращения: 29.11.2026).",
  "[4] Miranda D. J. F., Ferreira M., Kucinskis F., McComas D. A Comparative Survey on Flight Software Frameworks for «New Space» Nanosatellite Missions // Journal of Aerospace Technology and Management. 2019. Vol. 11. Art. e4619. DOI: 10.5028/jatm.v11.1081.",
  "[5] Bocchino R. L., Canham T. K., Watney G. J., Reder L. J., Levison J. W. F Prime: An Open-Source Framework for Small-Scale Flight Software Systems // Proceedings of the 32nd Annual AIAA/USU Conference on Small Satellites. Logan, USA, 2018. URL: https://s3vi.ndc.nasa.gov/ssri-kb/static/resources/CL18-2993.pdf (дата обращения: 29.11.2026).",
  "[6] Canham T. K. The Mars Ingenuity Helicopter — A Victory for Open-Source Software: preprint. Pasadena: Jet Propulsion Laboratory, NASA, 2022. NTRS 20230005509. URL: https://ntrs.nasa.gov/citations/20230005509 (дата обращения: 29.11.2026).",
  "[7] McComas D., Padilla J., Volpe M. et al. The Core Flight System (cFS) Community: Providing Low Cost Solutions for Small Spacecraft. NASA Technical Reports Server, 2016. NTRS 20160010300. URL: https://ntrs.nasa.gov/citations/20160010300 (дата обращения: 29.11.2026).",
  "[8] Eshaq M. et al. CubeSat Flight Software: Insights and a Case Study // Journal of Spacecraft and Rockets. 2025. DOI: 10.2514/1.A35882.",
  "[9] Wu Q. et al. Porting NASA cFS Flight Software Framework to Safety Microcontroller // Electronics. 2026. Vol. 15, No. 5. Art. 1020. DOI: 10.3390/electronics15051020.",
  "[10] Lagadrillière P.-A. et al. Confronting or Linking CSP and CCSDS? A View on How to Combine Both Protocol Solutions // Proceedings of the 37th Annual AIAA/USU Conference on Small Satellites. Logan, USA, 2023. Paper SSC23-P3-20. URL: https://digitalcommons.usu.edu/cgi/viewcontent.cgi?article=5699&context=smallsat (дата обращения: 29.11.2026).",
  "[11] libcsp — Cubesat Space Protocol: открытая реализация протокола // GitHub. URL: https://github.com/libcsp/libcsp (дата обращения: 29.11.2026).",
  "[12] Smart Small Satellites: Design, Modelling and Development: Proceedings of the International Conference on Small Satellites and its Applications (ICSS 2022). Singapore: Springer, 2023. ISBN 978-981-19-7198-3. DOI: 10.1007/978-981-19-7198-3.",
  "[13] ESA Space Debris Office. ESA's Space Environment Report 2024. ESA, 2024. URL: https://www.esa.int/articles/esa-space-environment-report-2024 (дата обращения: 29.11.2026).",
  "[14] State-of-the-Art Small Spacecraft Technology. NASA, 2024. URL: https://www.nasa.gov/wp-content/uploads/2025/02/soa-2024.pdf (дата обращения: 29.11.2026).",
  "[15] IMARC Group. CubeSat Market Size, Share and Industry Analysis, 2025–2034. IMARC, 2025. URL: https://www.imarcgroup.com/cubesat-market (дата обращения: 29.11.2026).",
];
for (const r of refs) children.push(refEntry(r));

// Копирайт
children.push(new Paragraph({
  alignment: AlignmentType.RIGHT,
  spacing: { before: 360, line: LINE },
  children: [new TextRun({ text: "© Дуплей Максим Игоревич, 2026", size: 24, font: FONT, color: "000000" })],
}));

// ---------- документ ----------
const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: FONT, size: 24, color: "000000" },
        paragraph: { spacing: { line: LINE } },
      },
      heading1: {
        run: { font: FONT, size: 28, bold: true, color: "000000" },
        paragraph: { spacing: { before: 320, after: 200, line: LINE } },
      },
    },
  },
  sections: [{
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1440, bottom: 1440, left: 1701, right: 1417, header: 850, footer: 992 },
        pageNumbers: { start: 1 },
      },
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ children: [PageNumber.CURRENT], size: 22, font: FONT, color: "000000" })],
        })],
      }),
    },
    children,
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync(OUTPUT, buf);
  console.log("OK, bytes:", buf.length);
});
