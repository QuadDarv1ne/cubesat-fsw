import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Бортовое ПО кубсатов — обучающий курс",
    short_name: "FSW кубсатов",
    description:
      "Интерактивный курс по бортовому ПО CubeSat: архитектура, RTOS, CSP, NASA cFS, F Prime, телеметрия, тестирование.",
    start_url: "/",
    display: "standalone",
    background_color: "#050A14",
    theme_color: "#0B1626",
    lang: "ru",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
