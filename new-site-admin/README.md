# new-site-admin

Админ-панель на **Next.js 16** + **React 19**, стили как у участниковского сайта **`new-site`** (Tailwind CSS v4, `globals.css`, шрифт Montserrat).

## Запуск

В корне проекта есть `.npmrc` с `legacy-peer-deps=true` (как при разрешении peer Next/React на Windows).

```bash
npm install
npm run dev
```

По умолчанию порт **3001** (чтобы не пересекаться с `new-site` на 3000).

## Мок-API

- `src/lib/admin-api-with-mocks.ts` — контракт `AdminApi` и `createAdminMockApi()` (копия логики с `new-site-admin-old`, импорты на `@/lib/...`).
- `src/lib/admin-api-provider.tsx` — `useAdminApi()` для клиентских компонентов.

После правок в Nuxt-эталоне имеет смысл **синхронизировать** этот файл вручную или вынести общий пакет в `packages/`.

## Вход (мок)

Любой **11-значный** телефон и **непустой** пароль; сессия — cookie `sportmax_admin_session` и `localStorage.currentUser` (как в Nuxt-эталоне).
