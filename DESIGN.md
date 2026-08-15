---
name: "Медвежья поляна"
description: "Mobile-first лендинг гостевых домов в направлении «Вечерний огонёк»."
colors:
  forest: "#06150f"
  pine: "#123b2c"
  olive: "#a7b565"
  milk: "#f4f0e5"
  ink: "#102019"
  wood: "#d99a4d"
  line: "rgba(244, 240, 229, 0.18)"
typography:
  display:
    fontFamily: "Montserrat Variable, Montserrat, Arial, sans-serif"
    fontSize: "clamp(3.1rem, 15.6vw, 5.6rem)"
    fontWeight: 900
    lineHeight: 0.79
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Montserrat Variable, Montserrat, Arial, sans-serif"
    fontSize: "clamp(2rem, 8vw, 3.6rem)"
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Montserrat Variable, Montserrat, Arial, sans-serif"
rounded:
  image: "14px"
  control: "16px"
  section: "18px"
  modal: "20px"
components:
  button-primary:
    backgroundColor: "{colors.olive}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "52px"
  accordion:
    backgroundColor: "#faf8f1"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  booking-modal:
    backgroundColor: "{colors.milk}"
    textColor: "{colors.ink}"
    rounded: "{rounded.modal}"
---

# Design System: Медвежья поляна

## Overview

**Creative North Star: «Вечерний огонёк» (`46d0dd75`).** Реальное место ведёт рассказ, интерфейс помогает выбрать. Это одностраничный mobile-first сайт для семейного отдыха: глубокий лес, молочный фон, хвойный зелёный, оливковые действия и янтарно-древесные акценты.

Надзаголовок над именем в hero — обязательная часть утверждённой композиции. Сценарий страницы: увидеть место → раскрыть дом → пролистать реальные фото → понять развлечения и баню → прочитать отзывы → открыть бронирование → найти контакты.

## Colors

- **Forest:** основной вечерний фон hero, тёмных accordion-сцен и footer.
- **Pine:** контакты, выбранные состояния формы и функциональные акценты.
- **Olive:** основной CTA и круглые индикаторы раскрытия.
- **Milk / Ink:** базовая светлая поверхность и основной текст.
- **Wood:** надзаголовки, рубрики и тёплые локальные акценты.
- **Line:** полупрозрачные границы поверх тёмных сцен.

## Typography

Весь интерфейс использует только Montserrat Variable с кириллицей и системными fallback. Hero — сверхжирный, плотно набранный и двухстрочный; секционные заголовки также плотные. Надзаголовки набраны uppercase, мелким кеглем, с широким tracking. Не вводить второй display- или body-шрифт.

## Layout

- Базовый контрольный viewport — 375 px; shell имеет боковые поля 16 px и максимум 1180 px.
- Hero занимает не меньше `100svh`. Фасад остаётся главным видимым объектом: изображение сфокусировано около 63% по горизонтали, текст собран снизу и не закрывает дома.
- Условия под hero — компактная сетка 2×2; на широком экране — четыре колонки.
- Пять объектов — нативный accordion; первый открыт, одновременно работает именованная группа `details`.
- Фото и отзывы на мобильном — горизонтальные snap-rails с видимым краем следующего элемента. От 760 px фото становятся четырёхколоночной сеткой; review rail сохраняет горизонтальный характер.
- При 760 px включаются desktop navigation, двухколоночные route/contacts и расширенные accordion layouts; секционный ритм растёт с 64 до 92 px.
- Footer завершает страницу логотипом и локацией, ссылками на телефон/WhatsApp/доступные соцсети и раскрываемой политикой данных.

## Elevation & Depth

Глубина строится тональными плоскостями и реальными фотографиями. Мягкая тень допустима только для раскрытого mobile menu, modal backdrop/booking panel и success notice; обычные accordion и review surfaces остаются спокойными, с тонкой границей.

## Shapes

Основной язык поверхностей — мягкие прямоугольники с радиусами 14–20 px: фотографии 14 px, CTA и accordion 16 px, крупные сцены 18 px, modal 20 px. Круг используется только для `+` раскрытия и нумерации шагов; компактные amenity chips могут быть capsule-shaped.

## Components

### Hero

Реальный вечерний фасад, официальный логотип, обязательный надзаголовок, двухстрочное имя, короткий lead, текстовая ссылка «Выбрать домик» и сетка условий. На desktop вертикальный градиент сменяется левым затемнением, чтобы дома справа оставались открыты.

### Property Accordion & Rails

Summary высотой не менее 82 px показывает имя, тип, вместимость, цену и вращающийся `+`. Внутри — горизонтальная лента реальных фото, описание, amenity chips, честная временная цена и полноширинный CTA бронирования. Photo cards не накладываются друг на друга.

### Booking Modal

Все CTA открывают нативный `dialog`, не удлиняя лендинг; CTA конкретного объекта предварительно выбирает его. Панель ограничена 630 px и `94dvh`, прокручивается внутри, имеет sticky header и 48×48 px close control. Форма сохраняет loading/empty/error/selected/disabled/success states; после успеха modal закрывается и появляется отдельное `aria-live` notice.

### Footer & Contacts

Хвойный contact block содержит номер, локацию, часы ответа, бронирование, звонок и WhatsApp. Тёмный footer повторяет официальный знак, реальные контакты и политику обработки данных; ссылки имеют цель не меньше 44 px.

## Do's and Don'ts

### Do

- **Do** проектировать сначала на 375 px и проверять видимость фасада, rails, accordion и modal.
- **Do** сохранять надзаголовок hero как явное требование, несмотря на общие рекомендации сокращать kickers.
- **Do** использовать только реальные материалы заказчика и вести provenance в `public/images/PROVENANCE.md`; `logo.png` не перерисовывать и не перекрашивать.
- **Do** сохранять focus-visible (3 px), цели от 44 px, семантические `details`/`dialog`, alt-тексты, `aria-live`, reduced motion и отсутствие горизонтального скролла страницы.

### Don't

- **Don't** возвращать сетку одинаковых property cards, постоянную booking-секцию или фиксированный mobile dock.
- **Don't** вводить второй шрифт, glassmorphism, тяжёлые декоративные тени или новые непроверенные изображения.
- **Don't** скрывать временность цен/отзывов и неподтверждённые привязки `family-1-*` / `family-2-*`.
