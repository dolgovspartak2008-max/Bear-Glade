# Медвежья поляна

Мобильный одностраничный сайт гостевых домов на Нугуше с серверным бронированием, PostgreSQL и управлением слотами через Telegram-бота.

## Локальный запуск

Требуются Node.js 20+, pnpm и Docker Desktop.

```bash
cp .env.example .env
docker compose up -d
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Сайт откроется на `http://localhost:3000`. Seed создаёт по два демонстрационных будущих интервала для каждого объекта.

## Настройка

Все публичные данные собраны в `config/site.ts`: объекты, цены, вместимость, контакты, тексты, адрес, координаты, фотографии и отзывы. Временные данные помечены флагами `isTemporary`, `needsConfirmation` и `placeholder`.

Секреты и окружение задаются через `.env` по образцу `.env.example`:

- `DATABASE_URL` — PostgreSQL;
- `TELEGRAM_BOT_TOKEN` — токен бота;
- `TELEGRAM_ADMIN_ID` — единственный Telegram ID администратора;
- `TELEGRAM_WEBHOOK_SECRET` — длинный случайный секрет webhook;
- `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME` — username бота без `@`;
- `NEXT_PUBLIC_OWNER_TELEGRAM_URL`, `NEXT_PUBLIC_VK_URL` — необязательные ссылки владельца; пустые ссылки не показываются;
- `PUBLIC_PHONE_DISPLAY`, `PUBLIC_PHONE_RAW`, `PUBLIC_WHATSAPP_URL` — публичные контакты.

На Vercel обязательно задайте `DATABASE_URL` и Telegram-переменные в настройках проекта. Сборка не запускает `prisma generate`: готовый клиент хранится в `generated/prisma`, поэтому установка не зависит от пути конфигурации Vercel.

Webhook направляется на `https://ваш-домен/api/telegram/webhook` и должен передавать заголовок `X-Telegram-Bot-Api-Secret-Token` со значением `TELEGRAM_WEBHOOK_SECRET`.

## Проверки

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Перед публикацией нужно подтвердить цены, адрес, координаты, часы ответа, привязки двух семейных подборок, заменить демонстрационные отзывы, добавить полную политику обработки персональных данных и настроить реальные значения Telegram/PostgreSQL.
