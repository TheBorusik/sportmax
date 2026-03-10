# Документация проекта Sportmax Next.js

Подробное описание структуры, принципов и шагов разработки.

---

## 1. Запуск проекта

### 1.1. Установка зависимостей

```bash
npm install
```

**Что происходит:** `npm install` читает `package.json` и ставит все зависимости в `node_modules`.

### 1.2. Режим разработки

```bash
npm run dev
```

**Что происходит:**
- Запускается dev-сервер Next.js
- Включены Hot Module Replacement (HMR) — изменения видны сразу
- Сайт доступен на `http://localhost:3000`

### 1.3. Сборка для продакшена

```bash
npm run build
```

**Что происходит:**
- Компиляция TypeScript
- Оптимизация изображений (WebP/AVIF, сжатие)
- Минификация JS и CSS
- Результат в папке `.next/`

### 1.4. Запуск production-сборки

```bash
npm run start
```

**Важно:** Перед этим обязательно выполнить `npm run build`.

---

## 2. Что за чем мы делаем

### Шаг 1: Next.js как основа

Next.js даёт:
- **App Router** — маршрутизация через папки
- **Server Components** по умолчанию
- **Client Components** для интерактивности (Swiper, модалки и т.д.)
- **Image** — встроенная оптимизация картинок

### Шаг 2: TypeScript

Типизация помогает:
- Ловить ошибки на этапе разработки
- Улучшать автодополнение
- Структурировать данные

### Шаг 3: Tailwind CSS

Tailwind — utility-first:
- Не нужны отдельные CSS-файлы на каждый блок
- Удобная адаптивность (`md:`, `lg:`)
- Встроенная поддержка тёмной темы

### Шаг 4: Swiper

Swiper используется для:
- Слайдеров и каруселей
- Логики свайпа и пагинации
- Модулей (Autoplay, Pagination, Navigation и т.д.)

Компоненты со Swiper помечаются `"use client"`, так как Swiper работает на клиенте.

### Шаг 5: Оптимизация изображений

Настройка в `next.config.ts`:

```ts
images: {
  formats: ["image/avif", "image/webp"],
}
```

**При сборке и запросе:**
1. Next.js обрабатывает картинки через Sharp
2. Генерирует WebP и AVIF
3. Отдаёт браузеру тот формат, который он поддерживает

**Пример:**
- Chrome, Firefox, Safari — получают AVIF или WebP
- Старые браузеры — оригинал (JPEG/PNG)

### Шаг 6: BEM

**Block Element Modifier:**
- `block` — блок (`card`, `header`)
- `block__element` — элемент (`card__title`)
- `block--modifier` — модификатор (`card--active`)

Функции в `src/lib/bem.ts`:
- `block(name)` — класс блока
- `block(name, { mod: true })` — блок с модификаторами
- `element(block, elem)` — элемент блока

---

## 3. Структура и чистый код

### Папки

```
src/
├── app/          # Роутинг и layout
├── components/   # UI-компоненты
└── lib/          # Утилиты и хелперы
```

### Правила

1. **Один компонент — один файл** (или папка с index.tsx)
2. **Типизация** — явные интерфейсы для пропсов и данных
3. **Без магии** — предсказуемые имена и структура
4. **BEM** — для классов в разметке

### Пример BEM в JSX

```tsx
<div className={block("card", { active: true })}>
  <h2 className={element("card", "title")}>Заголовок</h2>
  <p className={element("card", "text")}>Текст</p>
</div>
```

---

## 4. Добавление новых страниц

1. Создать папку в `src/app/`:
   - `src/app/about/page.tsx` → маршрут `/about`
2. В папке обязательно создать `page.tsx`.
3. Для layout — добавить `layout.tsx` в нужную папку.

---

## 5. Добавление Swiper-слайдера

1. Создать клиентский компонент (`"use client"`).
2. Импортировать Swiper и нужные модули.
3. Подключить стили: `import "swiper/css"` и `import "swiper/css/pagination"`.

Пример — `src/components/example-slider/ExampleSlider.tsx`.

---

## 6. Работа с изображениями

Использовать `next/image`:

```tsx
import Image from "next/image";

<Image
  src="/path/to/image.jpg"
  alt="Описание"
  width={800}
  height={600}
/>
```

Картинки из `public/` автоматически оптимизируются. Для внешних URL нужно настроить `remotePatterns` в `next.config.ts`.

---

## 7. Проверка и форматирование

```bash
# ESLint
npm run lint
```

Перед коммитом желательно прогонять `npm run lint` и убедиться, что `npm run build` завершается без ошибок.
