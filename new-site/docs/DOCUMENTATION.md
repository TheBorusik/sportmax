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

---

## 3. Описание установленных библиотек

### axios

**Назначение:** HTTP-клиент для запросов к API.

**Работа с axios:**

Используйте готовый инстанс из `src/lib/axios.ts` (учитывает `NEXT_PUBLIC_API_URL`):

```ts
import { api } from "@/lib/axios";

const { data } = await api.get("/users");
await api.post("/users", { name: "Иван" });
```

---

### Prettier

**Назначение:** Форматирование кода (отступы, кавычки, точки с запятой).

**Использование:**

```bash
npm run format
```

Конфиг — `.prettierrc`. Для интеграции с ESLint — `eslint-config-prettier`.

---

### react-hook-form

**Назначение:** Работа с формами: валидация, управление полями, минимум ре-рендеров.

**Пример с zod:**

```tsx
"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type FormData = z.infer<typeof schema>;

export function LoginForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (data: FormData) => console.log(data);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register("email")} />
      {errors.email?.message}
      <input type="password" {...register("password")} />
      {errors.password?.message}
      <button type="submit">Войти</button>
    </form>
  );
}
```

Используется связка с `@hookform/resolvers` (установлен в проекте).

---

### zod

**Назначение:** Схемы и валидация данных с выводом типов TypeScript.

```ts
import { z } from "zod";

const UserSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
});

type User = z.infer<typeof UserSchema>;

const data = UserSchema.parse(response); // валидация + типы
```

---

### zustand

**Назначение:** Лёгкий стейт-менеджер без провайдеров.

**Пример store:**

```ts
import { create } from "zustand";

interface CounterStore {
  count: number;
  increment: () => void;
}

export const useCounterStore = create<CounterStore>((set) => ({
  count: 0,
  increment: () => set((s) => ({ count: s.count + 1 })),
}));
```

В компоненте:

```tsx
const { count, increment } = useCounterStore();
```

---

### lucide-react

**Назначение:** Набор иконок для React.

```tsx
import { Heart, Settings, ChevronRight } from "lucide-react";

<Heart size={24} className="text-red-500" />
<Settings strokeWidth={1.5} />
```

---

### @tanstack/react-query

**Назначение:** Управление серверным состоянием: кеш, фоновое обновление, retry.

**Настройка:** обёртка `Providers` в `layout.tsx` уже подключена.

**Пример использования:**

```tsx
"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

function UserList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["users"],
    queryFn: () => fetch("/api/users").then((r) => r.json()),
  });

  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (newUser) => fetch("/api/users", {
      method: "POST",
      body: JSON.stringify(newUser),
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  if (isLoading) return <div>Загрузка...</div>;
  return <ul>{data?.map((u) => <li key={u.id}>{u.name}</li>)}</ul>;
}
```

---

### ENV (переменные окружения)

**Назначение:** Конфигурация API URL, ключей и т.д.

Next.js поддерживает `.env`, `.env.local`, `.env.production` без доп. пакетов.

Правила:
- `NEXT_PUBLIC_*` — доступны в браузере
- без префикса — только на сервере

Пример `.env.local`:

```
NEXT_PUBLIC_API_URL=https://api.example.com
NEXT_PUBLIC_WS_URL=wss://ws.example.com
```

Шаблон — `.env.example` (не содержит секретов).

---

### WebSocket

**Назначение:** Ожидание в реальном времени (уведомления, чат и т.д.).

Используется нативный API + хук `src/hooks/useWebSocket.ts`:

```tsx
"use client";
import { useWebSocket } from "@/hooks/useWebSocket";

const wsUrl = process.env.NEXT_PUBLIC_WS_URL ?? "ws://localhost:3001";

export function LiveFeed() {
  const { readyState } = useWebSocket(wsUrl, {
    onMessage: (e) => console.log(JSON.parse(e.data)),
    onOpen: () => console.log("Подключено"),
  });

  return <div>Статус: {readyState === WebSocket.OPEN ? "online" : "offline"}</div>;
}
```

---

## 4. Структура и чистый код

### Папки

```
src/
├── app/              # Роутинг и layout
│   ├── cabinet/      # Личный кабинет (авторизация, dashboard)
│   └── ...
├── components/       # UI-компоненты
│   ├── cabinet/      # Компоненты кабинета
│   └── layout/       # Header, навигация
├── stores/           # Zustand stores (authStore)
├── lib/              # Утилиты и хелперы
└── hooks/            # Хуки (useWebSocket)
```

### Правила

1. **Один компонент — один файл** (или папка с index.tsx)
2. **Типизация** — явные интерфейсы для пропсов и данных
3. **Без магии** — предсказуемые имена и структура

---

## 5. Добавление новых страниц

1. Создать папку в `src/app/`:
   - `src/app/about/page.tsx` → маршрут `/about`
2. В папке обязательно создать `page.tsx`.
3. Для layout — добавить `layout.tsx` в нужную папку.

---

## 6. Добавление Swiper-слайдера

1. Создать клиентский компонент (`"use client"`).
2. Импортировать Swiper и нужные модули.
3. Подключить стили: `import "swiper/css"` и `import "swiper/css/pagination"`.

Пример — `src/components/example-slider/ExampleSlider.tsx`.

---

## 7. Работа с изображениями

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

## 8. Проверка и форматирование

```bash
# ESLint
npm run lint

# Prettier (форматирование кода)
npm run format
```

Перед коммитом желательно прогонять `npm run lint`, `npm run format` и убедиться, что `npm run build` завершается без ошибок.

---

## 9. Личный кабинет

Полная документация по системе личного кабинета — **[CABINET.md](./CABINET.md)**.

Кратко:
- Авторизация по телефону (`react-phone-number-input`, Zustand + sessionStorage)
- Dashboard: расписание, тренеры, абонемент, QR-код, профиль
- Защита маршрутов: редирект на `/cabinet` при отсутствии сессии

---

## 10. Связанные документы

- **[CABINET.md](./CABINET.md)** — личный кабинет: структура, страницы, авторизация
- **[GitLab + Cursor](GITLAB_CURSOR.md)** — работа с GitLab в связке с Cursor: настройка, ежедневные команды, решение проблем
