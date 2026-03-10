# Sportmax — Next.js

Современный проект на **Next.js 16**, **TypeScript**, **Tailwind CSS** и **Swiper** с методологией BEM и автоматической оптимизацией изображений.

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
```

После `npm run dev` откройте [http://localhost:3000](http://localhost:3000).

## Технологии

| Технология | Назначение |
|------------|------------|
| **Next.js 16** | React-фреймворк с App Router |
| **TypeScript** | Типизация |
| **Tailwind CSS** | Utility-first стили |
| **Swiper** | Слайдеры и карусели |
| **BEM** | Именование CSS-классов |
| **next/image** | Оптимизация картинок (WebP/AVIF) |

## Структура проекта

```
new-site/
├── src/
│   ├── app/              # App Router (страницы, layout)
│   │   ├── layout.tsx    # Корневой layout
│   │   ├── page.tsx      # Главная страница
│   │   └── globals.css   # Глобальные стили
│   ├── components/       # React-компоненты
│   │   └── example-slider/
│   └── lib/              # Утилиты
│       └── bem.ts        # BEM helpers
├── public/               # Статические файлы
├── next.config.ts        # Конфиг Next.js
├── tailwind.config.ts    # Конфиг Tailwind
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

## BEM

Используется утилита `src/lib/bem.ts`:

```ts
block("card")                    // "card"
block("card", { active: true })  // "card card--active"
element("card", "title")         // "card__title"
```

Подробнее — в [docs/DOCUMENTATION.md](./docs/DOCUMENTATION.md).

## Документация

- [docs/DOCUMENTATION.md](./docs/DOCUMENTATION.md) — детальное описание шагов, принципов и команд.
