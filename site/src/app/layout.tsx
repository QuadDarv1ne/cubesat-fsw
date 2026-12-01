import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

export const viewport: Viewport = {
  themeColor: "#0B1626",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Бортовое ПО кубсатов — обучающий курс",
    template: "%s — Бортовое ПО кубсатов",
  },
  description:
    "Интерактивный курс по бортовому программному обеспечению CubeSat: архитектура, FreeRTOS и Zephyr, протокол CSP, NASA cFS, F Prime. Теория с примерами кода, интерактивные лаборатории и разбор инженерных задач.",
  keywords: ["CubeSat", "бортовое ПО", "FreeRTOS", "Zephyr", "CSP", "NASA cFS", "F Prime", "курс", "космос"],
  authors: [{ name: "Дуплей Максим Игоревич" }],
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: "Бортовое ПО кубсатов",
    title: "Бортовое ПО кубсатов — обучающий курс",
    description:
      "10 модулей, 27 уроков: архитектура, RTOS, CSP, NASA cFS, F Prime, телеметрия, тестирование. Интерактивные лаборатории и задачи с пошаговым разбором.",
  },
  twitter: {
    card: "summary",
    title: "Бортовое ПО кубсатов — обучающий курс",
    description:
      "Интерактивный курс по бортовому ПО CubeSat: лаборатории, задачи с разбором, квиз. Автор — Дуплей Максим Игоревич.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
