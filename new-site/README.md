# Sportmax — Next.js

Современный проект на **Next.js 16**, **TypeScript**, **Tailwind CSS** и **Swiper** с автоматической оптимизацией изображений.

## Быстрый старт

```bash
# Установка зависимостей (если ещё не установлены)
npm install

# Режим разработки
npm run dev

# Сборка для продакшена
npm run build

# Запуск production-сборки
npm run start

# Проверка кода (ESLint)
npm run lint

# Форматирование (Prettier)
npm run format
```

После `npm run dev` откройте [http://localhost:3000](http://localhost:3000).

## Технологии

| Технология | Назначение |
|------------|------------|
| **Next.js 16** | React-фреймворк с App Router |
| **TypeScript** | Типизация |
| **Tailwind CSS** | Utility-first стили |
| **Swiper** | Слайдеры и карусели |
| **axios** | HTTP-клиент |
| **react-hook-form** + **zod** | Формы и валидация |
| **zustand** | Стейт-менеджер |
| **@tanstack/react-query** | Кеш и запросы к API |
| **lucide-react** | Иконки |
| **Prettier** | Форматирование кода |
| **next/image** | Оптимизация картинок (WebP/AVIF) |

## Структура проекта

```
new-site/
├── src/
│   ├── app/              # App Router (страницы, layout)
│   │   ├── layout.tsx    # Корневой layout
│   │   ├── providers.tsx # React Query Provider
│   │   ├── page.tsx      # Главная страница
│   │   └── globals.css   # Глобальные стили
│   ├── components/       # React-компоненты
│   ├── hooks/            # useWebSocket и др.
│   └── lib/              # axios, утилиты
├── public/               # Статические файлы
├── .env.example          # Шаблон переменных окружения
├── next.config.ts        # Конфиг Next.js
└── package.json
```

## Оптимизация изображений

Компонент `next/image` автоматически:

- Уменьшает размеры под layout
- Конвертирует в **WebP** и **AVIF** (по поддержке браузера)
- Откладывает загрузку (lazy load)
- Предотвращает layout shift

Настройка в `next.config.ts`:

```ts
images: {
  formats: ["image/avif", "image/webp"],
}
```

## Документация

- [docs/DOCUMENTATION.md](./docs/DOCUMENTATION.md) — детальное описание шагов, принципов и команд.
