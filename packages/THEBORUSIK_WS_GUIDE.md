# Руководство по пакетам `@theborusik/ws` и `@theborusik/ws-react`

Документ описывает назначение пакетов, модель протокола с сервером, все основные точки расширения и примеры использования (Vanilla JS/TS и React/Next.js).

---

## 1. Для чего эти пакеты

### `@theborusik/ws`

Браузерный клиент для **WebSocket** с поддержкой **шифрования** и **запрос–ответ по `CorrelationId`**, ориентированный на тот же класс бэкендов, что и приложение *ergo-engineering-business-app*:

- После открытия сокета выполняется **повторная авторизация** по сохранённому `tokenId` (**`ReAuth`**) при наличии сессии в хранилище.
- **Логин** (`Login`): пароль не уходит в открытом виде — используется **HMAC-SHA1** в base64 с солью **`deviceId`** (как в исходном приложении).
- Обмен ключами: **RSA-OAEP** + **AES-GCM** для полезной нагрузки; для уже установленной сессии сообщения шифруются с учётом **счётчика сообщений** (`keyCount`) и производного ключа (HOTP-подобная схема на стороне клиента).
- Любой «RPC» в стиле `MessageType.Request` + метод API в `Payload.Type` оформляется через **`sendRequest`**, ответ ожидается по тому же **`CorrelationId`**, при **`Type === "Error"`** промис **отклоняется** с `Payload` как **`ServerError`**.

Пакет **не привязан к React**: его можно использовать в любом фронтенде с `window` и Web Crypto API.

### `@theborusik/ws-react`

Тонкая обёртка над `@theborusik/ws` для **React**:

- **`WebSocketProvider`** — создаёт один экземпляр `AuthWebSocket`, вызывает **`connect()`**, синхронизирует флаги подключения/авторизации с React-состоянием.
- **`useWebSocket`** — доступ к контексту и экземпляру сокета (только внутри **`WebSocketProvider`**).
- В сборку в начало `dist` добавляется директива **`"use client"`**, чтобы пакет корректно подключался из **Next.js App Router**.

---

## 2. Установка и приватный реестр

В корне проекта или в домашнем `~/.npmrc`:

```ini
@theborusik:registry=https://npm.theborusik.ru/
```

Установка:

```bash
npm login --registry https://npm.theborusik.ru/
npm install @theborusik/ws
npm install @theborusik/ws @theborusik/ws-react
```

**Peer-зависимости**

- `@theborusik/ws-react`: `react >= 18`, `@theborusik/ws` (совместимая мажор/минор линия).

**Next.js 16 и Turbopack:** если пакеты подключены через `file:…` или `npm link`, иногда `next build` (Turbopack по умолчанию) не резолвит `@theborusik/ws`. Тогда используйте `next build --webpack` или ставьте опубликованные версии из реестра обычным `npm install`.

---

## 3. Модель данных на wire и в коде

### Конверт `WsMessage` (как приходит JSON по WebSocket)

Поля (упрощённо):

| Поле | Назначение |
|------|------------|
| `Payload` | Строка base64 или зашифрованный блок (зависит от `Encrypted`) |
| `AdditionalData` | Доп. base64 JSON (код сообщения, счётчик и т.д.) |
| `Encrypted` | Булево: зашифровано ли тело |
| `Nonce` | Для AES-GCM |

### Логическое сообщение `Message` (после расшифровки)

| Поле | Назначение |
|------|------------|
| `Type` | Строка: `Login`, `ReAuth`, `Request`, `Response`, `AuthResult`, `ReAuthResult`, `Logout`, `LogoutResult`, `Error`, … |
| `CorrelationId` | Связывает запрос и ответ |
| `TimeStamp` | ISO-время |
| `Payload` | Тело запроса/ответа |

### Ошибки сервера

При ответе с `Type === "Error"` методы `sendRequest` / `sendWsMessage` / `authMessage` **reject** с объектом **`ServerError`**: как `Code`, так и `Message` опциональны (`Record`-стиль совместим с разными бэкендами).

### 3.1 Только транспорт в пакете

**`@theborusik/ws`** экспортирует типы **протокола WebSocket** (конверт, расшифрованное сообщение, события жизненного цикла, ошибка wire) и вспомогательные конструкции уровня «как на wire»:

| Файл | Содержимое |
|------|------------|
| `types.ts` | `Message`, `WsMessage`, `WebSocketEvents`, `ServerError`, отладочные типы, … |
| `protocol-types.ts` | **`MessageType`** (значения поля `Type` на wire), **`AuthRequest`** (типичное тело Login), **`TypedMessage`** |

**Имена методов API** (`VolleyDzenArea.*`, `ErgoArea.*` и т.д.), **DTO** (`Company`, `ProjectSale`, …) и любые **доменные** типы **не** входят в пакет — их задаёт **каждое приложение** под свой бэкенд.

```ts
import { MessageType, type Message } from "@theborusik/ws"
// ApiMethod, Company — в проекте, напр. import { ApiMethod } from "@/lib/websocket-types"
```

---

## 4. Пакет `@theborusik/ws` — API

### 4.1. Конструктор `AuthWebSocket(options: AuthWebSocketOptions)`

| Параметр | Тип | По умолчанию | Описание |
|----------|-----|--------------|----------|
| `url` | `string` | — | **Обязательно.** Полный `ws:` / `wss:` URL |
| `events` | `WebSocketEvents` | `{}` | Коллбеки жизненного цикла (см. ниже) |
| `session` | `SessionStore` | `createBrowserSessionStore()` | Хранилище сессии (см. §5) |
| `onDebugMessage` | `(msg) => void` | — | Лог запросов/ответов для отладки |
| `maxReconnectAttempts` | `number` | `5` | Число попыток переподключения |
| `reconnectDelayMs` | `number` | `1000` | Базовая задержка; фактическая = `delay * номер_попытки` |
| `defaultTimeoutMs` | `number` | `10000` | Таймаут ожидания ответа по `CorrelationId` |
| `reauthorizeOnConnect` | `boolean` | `true` | После `open` отправлять `ReAuth` при живой локальной сессии. `false` — только проверка токена/срока; при валидной сессии вы сами вызываете `reauth()` / `login()` |

### 4.2. `WebSocketEvents`

| Событие | Когда вызывается |
|---------|------------------|
| `onConnecting(true/false)` | Начало/конец попытки установить соединение |
| `onConnected(true/false)` | Сокет открыт или сброшен |
| `onAuthenticating(true/false)` | Идёт reauth после `open`, или сброшено |
| `onAuthenticated(true/false)` | Сессия считается установленной после `AuthResult`/`ReAuthResult` или сброшена |
| `onRequiredAuth()` | Нет `tokenId`, истекла сессия по `sessionExpiresAt`, или `reauth` упал |
| `onConnectionError()` | Исчерпаны ретраи или ошибка создания `WebSocket` |

После успешного `open` клиент ставит `onAuthenticating(true)`, проверяет сохранённую сессию локально и при `reauthorizeOnConnect !== false` (по умолчанию) отправляет **`ReAuth`**. Отключить авто-повтор: **`reauthorizeOnConnect: false`** в опциях конструктора или в **`wsOptions`** у `WebSocketProvider`, затем сами вызывайте **`reauth()`** / **`login()`** когда нужно.

### 4.3. Методы `AuthWebSocket`

| Метод | Описание |
|-------|----------|
| `connect(): Promise<void>` | Подключение; если уже `OPEN`, резолвит сразу |
| `retryConnection()` | Обнуляет счётчик ретраев и снова вызывает `connect()` |
| `disconnect()` | Закрывает сокет |
| `resetSession()` | `clearSession()` в store + сброс флагов «подключено/авторизовано» в коллбеках |
| `getState()` | Снимок `{ isConnecting, isConnected, isAuthenticating, isAuthenticated, session }` |
| `login(login, password)` | Инициализирует крипто, шлёт `Login` с хешем пароля; возвращает `Message` ответа |
| `reauth()` | Шлёт `ReAuth` по сохранённому `tokenId`; нужен открытый сокет |
| `logout()` | Шлёт `Logout` |
| `authMessage(payload, type, correlationId?, timeout?)` | Произвольное сообщение «как в auth» (тип строкой, напр. `VerifyLogin`) |
| `sendRequest(payload, apiMethod, options?)` | Оборачивает в `Type: "Request"`, `Payload: { Type, Payload, Priority }` |
| `sendWsMessage(message, timeout?)` | Низкоуровневая отправка уже собранного `Message` |

**`sendRequest` — третий аргумент `options`**

| Поле | По умолчанию |
|------|----------------|
| `ttl` | `"00:00:45"` |
| `priority` | `"Normal"` |
| `timeoutMs` | из `defaultTimeoutMs` конструктора |

Расширение экземпляра (редко; в приложениях чаще **фасад**, раздел 8.6):

```ts
import { AuthWebSocket, createAuthWebSocket, extendAuthWebSocket } from "@theborusik/ws"

export type ErgoWebSocket = AuthWebSocket & {
  getProjects(): Promise<unknown>
}

export function createErgoWebSocket(opts: ConstructorParameters<typeof AuthWebSocket>[0]): ErgoWebSocket {
  const base = createAuthWebSocket(opts)
  return extendAuthWebSocket(base, {
    async getProjects() {
      return this.sendRequest({}, "GetProjects")
    },
  })
}
```

Только если нужны методы на том же объекте, что в контексте: `WebSocketProvider<ErgoWebSocket> createClient={createErgoWebSocket}` и `useWebSocket<ErgoWebSocket>()`.

### 4.4. Жизненный цикл «как на практике»

1. `createAuthWebSocket({ url, events })` или `new AuthWebSocket({ url, events })`  
2. `await connect()`  
3. Если в `session` уже есть валидный `tokenId` и не истёк `sessionExpiresAt` → автоматически `reauth()` → при успехе `onAuthenticated(true)`.  
4. Если нет — `onRequiredAuth()`; UI вызывает `login(user, pass)`.  
5. Бизнес-методы: `await ws.sendRequest({}, "Your.Api.Method")`.

---

## 5. Сессия: `createBrowserSessionStore` и `SessionStore`

### Назначение

Хранит данные, без которых сервер не примет последующие зашифрованные сообщения:

- **deviceId** — стабильный идентификатор устройства в браузере  
- **key** (HOTP-подобный секрет после авторизации)  
- **keyCount** — монотонно растущий счётчик **на каждое** исходящее сообщение (`sendWsMessage` / `sendRequest` / `authMessage`)  
- **tokenId**, **sessionExpireTime**, **sessionExpiresAt** — данные сессии с сервера  

При **каждом** разрыве WebSocket счётчик в store **не сбрасывается** автоматически только из-за disconnect; сброс — через `clearSession()` / `resetSession()`. При частых переподключениях важно согласовать это с ожиданиями бэкенда (в ergo это уже обсуждалось в комментариях про «сбивается счётчик»).

### `createBrowserSessionStore(options?)`

| Опция | По умолчанию | Описание |
|--------|---------------|----------|
| `storage` | `window.localStorage` | Любая реализация `KeyValueStorage` (`getItem`/`setItem`/`removeItem`) |
| `prefix` | `"theborusik_ws"` | Префикс ключей в storage |

Ключи в `localStorage` имеют вид `{prefix}_device_id`, `{prefix}_key`, `{prefix}_key_count`, и т.д. Чтобы два приложения на одном домене не делили сессию — задайте **разные `prefix`** или разные объекты `session`.

### Кастомное хранилище

Реализуйте `KeyValueStorage` (например, обёртку над `sessionStorage`, или in-memory для тестов) и передайте в `createBrowserSessionStore({ storage: myStorage })`.

---

## 6. Криптография: класс `CryptoClient`

Экспортируется для продвинутых сценариев; в типичном случае используется только внутри `AuthWebSocket`.

Публичные методы:

| Метод | Назначение |
|-------|------------|
| `init()` | Генерация пары RSA, подготовка публичного ключа для `Login`/`ReAuth` |
| `getPublicKey()` | Base64-строка JWK публичного ключа (как ожидает ваш бэкенд) |
| `b64_hmac_sha1(value, secret)` | Хеш пароля для логина (секрет = `deviceId`) |
| `decryptMessage(wsMessage)` | Разбор входящего конверта в `Message` |
| `createWsMessage(message, encrypt, key, keyCount)` | Сборка исходящего конверта |
| `getTokenAndKey(payload)` | После `AuthResult`/`ReAuthResult`: расшифровка сессионных ключей |
| `decodeHOTPKey(value)` | Вспомогательно для полей HOTP с сервера |

**Ограничения:** только **`window`**, нужен **`crypto.subtle`** (HTTPS или localhost).

---

## 7. Отладка: `onDebugMessage`

Вызывается для каждого исходящего запроса (до таймаута) и для входящего ответа с тем же `CorrelationId`:

```ts
interface WebSocketDebugMessage {
  direction: "request" | "response"
  type: string
  data: unknown
  raw?: string
  success?: boolean // только для response; false при Type === "Error"
}
```

Удобно писать в консоль, Zustand или панель разработчика без зависимости от React.

---

## 8. Пакет `@theborusik/ws-react`

### 8.1. `WebSocketProvider`

| Prop | Тип | Описание |
|------|-----|----------|
| `children` | `ReactNode` | — |
| `url` | `string?` | Если задан — используется как полный WS URL **фиксированно** |
| `resolveUrl` | `() => string` | По умолчанию `defaultResolveWebSocketUrl` |
| `session` | `SessionStore?` | Общий store с `@theborusik/ws` |
| `createClient` | `CreateAuthWebSocket<T>?` | **В норме не передавать.** Провайдер вызывает **`createAuthWebSocket`** из `@theborusik/ws`. Prop только для тестов / нестандарта; тогда `useWebSocket<T>()` согласуйте с возвратом фабрики |
| `wsOptions` | `Omit<AuthWebSocketOptions, "url" \| "events" \| "session">?` | `onDebugMessage`, таймауты, ретраи, **`reauthorizeOnConnect`**, … |
| `onRequiredAuth` | `() => void` | Нет сессии / истекла / reauth не удался |
| `onAuthenticated` | `(ws: AuthWebSocket) => void` | После установки `onAuthenticated(true)` |
| `onConnectionError` | `() => void` | После исчерпания ретраев |

Провайдер **не** делает редирект на `/login` сам — передайте `useRouter` и `usePathname` в эти коллбеки при необходимости.

Приложение **не создаёт** сокет: только `<WebSocketProvider …>` и **`useWebSocket()`**; домен — отдельный класс/хук-фасад (раздел 8.6).

### 8.2. `defaultResolveWebSocketUrl()`

Порядок:

1. Переменная окружения **`NEXT_PUBLIC_WS_URL`** (если доступен `process.env` в бандле).
2. **SSR** (`window` нет): `ws://localhost:10086/ws`.
3. **localhost / 127.0.0.1**: `ws://{host}:10086/ws`.
4. Иначе: `wss://{hostname}/ws` или `ws://…` по протоколу страницы.

Для Vercel/preview без прокси WS задайте **`NEXT_PUBLIC_WS_URL`** явно.

### 8.3. Пересоздание клиента

`useEffect` в провайдере зависит только от **`[urlProp]`** (props `url`).  
Изменения **`resolveUrl`**, **`wsOptions`**, **`session`** **не** пересоздают сокет автоматически; актуальные значения подхватываются через refs. Чтобы **принудительно** пересобрать клиент с новым URL, меняйте `url` или ключ React: `<WebSocketProvider key={wsUrl} url={wsUrl}>`.

### 8.4. Контекст

`useWebSocket()` — по умолчанию клиент из **`createAuthWebSocket`**, тип контекста **`AuthWebSocket`**. Дженерик **`useWebSocket<T>()`** нужен только если вы передали свой **`createClient`**.

| Поле | Тип |
|------|-----|
| `ws` | `T \| undefined` |
| `isConnecting` | `boolean` |
| `isConnected` | `boolean` |
| `isAuthenticating` | `boolean` |
| `isAuthenticated` | `boolean` |
| `hasConnectionError` | `boolean` |
| `retryConnection` | `() => Promise<void>` |

Вне провайдера **`useWebSocket()` бросает ошибку** — отдельного «optional»-хука нет.

Реэкспорт: **`AuthWebSocket`**, **`createAuthWebSocket`**, **`createBrowserSessionStore`**, типы **`AuthWebSocketOptions`**, **`AuthWebSocketCommands`**, **`SessionStore`**.

### 8.5. `WebSocketStatusOverlays` (слоты UI, логика в одном месте)

`WebSocketStatusOverlays` читает `useWebSocket()` и **в одном месте** решает, что показывать для:

- `isConnecting`
- `isAuthenticating`
- `hasConnectionError` + `retryConnection`

UI передаётся слотами через `components` (можно указать любой/не указывать вообще).

Рекомендуемый вариант для готового UI: пакет **`@theborusik/ws-react-overlay`** (он поставляет компоненты слотов, а логика остаётся в `@theborusik/ws-react`).

### 8.6. Домен без наследования (рекомендуемый способ в приложениях)

Библиотечный **`AuthWebSocket`** уже умеет универсальный вызов API: **`sendRequest`**, **`authMessage`**, **`sendWsMessage`**, плюс **`login` / `reauth` / `logout`**. В проекте **не нужно** объявлять `class X extends AuthWebSocket`.

Паттерн: один раз берёте **`ws`** из **`useWebSocket()`**, оборачиваете в свой класс или хук-фасад, который **принимает** `AuthWebSocket` (или тип **`AuthWebSocketCommands`** — только эти методы, удобно для тестов):

```tsx
"use client"

import { useWebSocket } from "@theborusik/ws-react"
import type { AuthWebSocketCommands } from "@theborusik/ws-react"
import { useMemo } from "react"

class ErgoApi {
  constructor(private readonly ws: AuthWebSocketCommands) {}

  getProjects() {
    return this.ws.sendRequest({}, "MyApp.GetProjects")
  }
}

export function useErgoApi() {
  const { ws } = useWebSocket()
  return useMemo(() => (ws ? new ErgoApi(ws) : null), [ws])
}
```

`WebSocketProvider` **без** `createClient`: создание клиента остаётся внутри `@theborusik/ws` / `@theborusik/ws-react`. Бизнес-логика только в фасаде.

---

## 9. Примеры

### 9.1. Только `@theborusik/ws` (TypeScript)

```ts
import { createAuthWebSocket, createBrowserSessionStore } from "@theborusik/ws"

const session = createBrowserSessionStore({ prefix: "myapp_ws" })

const ws = createAuthWebSocket({
  url: "wss://api.example.com/ws",
  session,
  events: {
    onRequiredAuth: () => console.warn("Нужен логин"),
    onAuthenticated: () => console.info("Сессия активна"),
  },
  defaultTimeoutMs: 15000,
  onDebugMessage: (m) => console.debug(m.direction, m.type),
})

await ws.connect()

if (!ws.getState().isAuthenticated) {
  await ws.login("user@example.com", "secret")
}

const res = await ws.sendRequest({ Id: 1 }, "MyCompany.MyApi.Get")
console.log(res.Payload)
```

### 9.2. Next.js App Router: отдельный client provider

Файл `components/ws-provider.tsx`:

```tsx
"use client"

import { WebSocketProvider } from "@theborusik/ws-react"
import { usePathname, useRouter } from "next/navigation"

export function AppWebSocketProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()

  return (
    <WebSocketProvider
      onRequiredAuth={() => {
        if (pathname !== "/login") router.push("/login")
      }}
      onAuthenticated={() => {
        if (pathname === "/login") router.push("/")
      }}
      wsOptions={{
        defaultTimeoutMs: 20000,
        onDebugMessage: (m) => {
          if (process.env.NODE_ENV === "development") console.debug("[ws]", m)
        },
      }}
    >
      {children}
    </WebSocketProvider>
  )
}
```

В `app/layout.tsx` обернуть дерево клиентским провайдером (через свой `Providers`, если нужно).

Страница логина:

```tsx
"use client"

import { useWebSocket } from "@theborusik/ws-react"
import { useState } from "react"
// import type { MyAuthWebSocket } from "@/lib/auth-websocket" // ваш клиент

export default function LoginPage() {
  const { ws, isConnected } = useWebSocket() // или useWebSocket<MyAuthWebSocket>()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!ws) return
    await ws.login(email, password)
  }

  return (
    <form onSubmit={onSubmit}>
      {/* поля */}
      <button type="submit" disabled={!isConnected || !ws}>
        Войти
      </button>
    </form>
  )
}
```

---

## 10. Совместимость с бэкендом

Пакеты рассчитаны на тот же контракт, что реализован в `ergo-engineering-business-app`:

- Типы сообщений **`Login`**, **`ReAuth`**, **`Logout`**, результаты **`AuthResult`**, **`ReAuthResult`**, **`LogoutResult`**.
- Запросы с **`Type: "Request"`** и **`Payload`** вида `{ Type: "<полное имя метода API>", Payload: <тело>, Priority }`.

Если ваш сервер использует **другие** имена полей или другой формат шифрования — потребуется форк или адаптер поверх `CryptoClient` / `sendWsMessage`.

---

## 11. Частые проблемы

| Симптом | Что проверить |
|---------|----------------|
| `Web Crypto API недоступен` | Открывайте сайт по **HTTPS** или **localhost** |
| После reconnect «ломается» сервер | Рассинхрон **`keyCount`**; согласовать с бэкендом или сбрасывать сессию при полном logout |
| `useWebSocket` падает | Компонент вне **`WebSocketProvider`** |
| Таймаут запроса | Увеличить **`defaultTimeoutMs`** / `sendRequest(..., { timeoutMs })` |
| CORS / не подключается WS | URL, прокси nginx, `wss` и сертификат |

---

## 12. Версии

В реестре по состоянию на публикацию: **`@theborusik/ws@0.0.1`**, **`@theborusik/ws-react@0.0.1`**. Для исправлений выпускайте патч-версии и публикуйте тем же процессом (`npm publish --registry https://npm.theborusik.ru/`).
