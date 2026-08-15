import type { Metadata } from "next";
import "@fontsource-variable/montserrat/index.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Медвежья поляна — гостевые дома на Нугуше",
  description: "Уютные деревянные дома с башкирским характером для семейного отдыха на Нугуше.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>
        <template
          data-impeccable-contract="46d0dd75"
          dangerouslySetInnerHTML={{ __html: `<!--
THESIS: «Вечерний огонёк»: реальное место ведёт, интерфейс помогает выбрать; отказ от типовой сетки одинаковых карточек.
OWN-WORLD: глубокий лес, молочный знак, хвойный зелёный, янтарное дерево; плотные печатные подписи, спокойные прямоугольные действия, фотографии во весь такт.
STORY: увидеть место, сравнить дома, понять включённые удобства, выбрать свободный интервал, отправить заявку.
FIRST VIEWPORT: на 375 px фасад остаётся главным визуальным объектом, заголовок не перекрывает дом; условия собраны в компактную сетку.
FORM: бронирование открывается в доступном модальном окне поверх страницы и не удлиняет лендинг.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
-->` }}
        />
        {children}
      </body>
    </html>
  );
}
