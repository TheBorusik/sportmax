## WS → WFM API: таблица запросов (SportMax)

Все запросы из `new-site` делаются через **WebSocket** (auth WS) и запускают **процессы в WFM**.

**Репозиторий WFM** (деревья процессов, правила и `WFM.Tools`): `C:\Users\borus\Documents\ProjectsNewSal\wfm` — в начале [WFM_CLIENT_ROLLOUT_PLAN.md](./WFM_CLIENT_ROLLOUT_PLAN.md) есть блок со ссылками на `.cursor/rules` и `WFM.Tools`.

### Нейминг процессов

- **`GetAll`** — в `InitialData` нет полей-фильтров (допустим только `Limit`). Любые фильтры — отдельный процесс **`Query`** (см. `.cursor/rules/wfm-process-naming-sportmax.mdc`).
- **Клиент (ЛК)**: `SportMax.Client.<Domain>.<SubDomain?>.<Qualifier?>.<Action>`
- **Админка** (целевой контур): `SportMax.Admin.*` — добавляются по мере появления UI админки.
- **Общие SubProcess**: `SportMax.Common.*` — не вызываются с сайта напрямую.

Подробнее: `.cursor/rules/wfm-process-naming-sportmax.mdc`.

### Контракт процесса = типы TypeScript

В `src/lib/ws-api-models.ts`:

- **`…Request`** для метода = **`InitialData`** процесса WFM.
- **`…Response`** = **`Result`** (payload в ответе `WFM.Execute` / FPH).

Строка процесса задаётся в enum **`ApiMethod`** (то, что уходит вторым аргументом в `sendRequest`).

### Общий формат вызова (sync)

Запуск процесса через `WFM.Execute`:

- **CommandName**: `WFM.Execute`
- **CommandBody**:

```json
{
  "ProcessName": "<process name>",
  "InitialData": { },
  "SaveCompleted": true,
  "SaveManual": true
}
```

Ожидаемый ответ — `CommonCommandResult` с полем `Result` (payload процесса).

> Транспортный конверт (FPH / AdapterName / TTL) зависит от окружения. В таблице ниже — **ProcessName + InitialData + Result**.

---

## Auth (не через `ApiMethod`; auth-server / WS)

| Операция | Примечание |
|---|---|
| Login / Logout / ReAuth | Методы клиента `AuthWebSocket`, не процессы `SportMax.Client.*`. |

---

## Profile (CRUD: `Profile`)

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| Получить профиль | `SportMax.Client.User.Profile.Get` | `{}` *(пользователь из сессии / AuthId)* | `{ "Profile": Profile }` — строка CRUD `Profile` + вложенный **`Profile.User`** (срез `User` для ЛК), см. `ws-api-models.ts` |
| Обновить профиль | `SportMax.Client.User.Profile.Update` | `{ "Profile": …, "User"?: … }` — поля CRUD профиля и опционально `User` (имя, контакты) | `{ "Profile": Profile }` |

---

## SubscriptionPlan (CRUD: `SubscriptionPlan`)

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| Все планы (без фильтров) | `SportMax.Client.SubscriptionPlan.GetAll` | `{ "Limit"?: number }` | `{ "Plans": SubscriptionPlan[] }` *(только `IsActive == true` в WFM для ЛК)* |
| Планы с фильтром (типы) | `SportMax.Client.SubscriptionPlan.Query` | `{ "Types"?: string[], "Limit"?: number }` | `{ "Plans": SubscriptionPlan[] }` *(тип `In` + только активные)* |

### Admin (цель)

| Операция | WFM ProcessName (план) | InitialData | Result |
|---|---|---|---|
| Все планы | `SportMax.Admin.SubscriptionPlan.Query` | фильтры / лимит | `{ "Plans": SubscriptionPlan[] }` |

---

## Subscription (CRUD: `Subscription`)

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| Текущая подписка пользователя | `SportMax.Client.User.Subscription.Current.Get` | `{}` | `{ "Subscription": Subscription \| null }` |

### Admin (цель)

| Операция | WFM ProcessName (план) | InitialData | Result |
|---|---|---|---|
| Все подписки | `SportMax.Admin.Subscription.Query` | фильтры | `{ "Subscriptions": Subscription[] }` |

*(Покупка/продление в ЛК — отдельный метод, добавить в `ApiMethod` и сюда, когда появится на фронте.)*

---

## Trainer (CRUD: `Trainer`)

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| Все тренеры | `SportMax.Client.Trainer.GetAll` | `{ "Limit"?: number }` | `{ "Trainers": Trainer[] }` |
| Тренеры с фильтром | `SportMax.Client.Trainer.Query` | `{ "IsPersonal"?: bool, "Limit"?: number }` *(нет поля — все; `true`/`false` — только этот признак)* | `{ "Trainers": Trainer[] }` |
| Карточка тренера | `SportMax.Client.Trainer.Get` | `{ "Id": long }` | `{ "Trainer": Trainer }` *(нет строки — CRUD Get кидает исключение; WFM уходит в шаг «Не найден», `ResultCode: Error`, тело ошибки в конверте команды)* |

---

## TrainerReview (CRUD: `TrainerReview`)

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| Отзывы по тренеру | `SportMax.Client.Trainer.Review.Query` | `{ "TrainerId": long, "Limit"?: number }` | `{ "Reviews": TrainerReview[] }` |
| Добавить отзыв | `SportMax.Client.Trainer.Review.Add` | `{ "TrainerId": long, "Rating": int, "Text": string }` | `{ "Review": TrainerReview }` |

---

## PersonalTrainingPackage (CRUD: `PersonalTrainingPackage`)

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| Мой пакет | `SportMax.Client.User.PersonalTrainingPackage.Get` | `{}` | `{ "Package": PersonalTrainingPackage \| null }` |
| Купить пакет | `SportMax.Client.User.PersonalTrainingPackage.Purchase` | `{ "TrainerId": long, "PackageName": string, "TotalSessions": int }` | `{ "Package": PersonalTrainingPackage }` |

---

## WorkoutType / Room / ScheduleSlot

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| Расписание слотов | `SportMax.Client.ScheduleSlot.Query` | `{ "Date": DateTime, "Limit"?: number }` | `{ "Slots": … }` — массив строк CRUD **`ScheduleSlot`** (см. `CRUD_MODELS_BACKEND.md`). Это **Query** (фильтры), не Get. |
| Справочник типов | `SportMax.Client.WorkoutType.GetAll` | `{ "Limit"?: number }` | `{ "WorkoutTypes": WorkoutType[] }` |
| Справочник залов | `SportMax.Client.Room.GetAll` | `{ "Limit"?: number }` | `{ "Rooms": Room[] }` |

---

## Booking (CRUD: `Booking`)

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| Записаться | `SportMax.Client.User.Booking.Add` | `{ "SlotId": long, "WorkoutDate": DateTime }` | `{ "Booking": Booking }` |
| Отменить | `SportMax.Client.User.Booking.Cancel` | `{ "Id": long }` | `{ "Ok": true }` |
| Мои записи | `SportMax.Client.User.Booking.Query` | `{ "From"?: DateTime, "To"?: DateTime, "Limit"?: number }` | `{ "Bookings": Booking[] }` |

---

## Visit (CRUD: `Visit`)

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| История посещений | `SportMax.Client.User.Visit.Query` | `{ "Month"?: int, "Year"?: int, "From"?: DateTime, "To"?: DateTime, "Limit"?: number }` | `{ "Visits": Visit[] }` |
| Статистика | `SportMax.Client.User.Visit.Stats.Get` | `{ "Month"?: int, "Year"?: int }` | `{ "ThisMonth": int, "Total": int }` |

---

## ShopItem / Order / OrderItem

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| Каталог без фильтров | `SportMax.Client.ShopItem.GetAll` | `{ "Limit"?: number }` | `{ "Items": ShopItem[] }` *(в WFM для ЛК — только `IsActive == true`)* |
| Каталог с фильтрами | `SportMax.Client.ShopItem.Query` | `{ "Categories"?: string[], "IsService"?: bool, "IsActive"?: bool, "Limit"?: number }` | `{ "Items": ShopItem[] }` *(категории — `In` по полю `Category`)* |
| Создать заказ | `SportMax.Client.User.Order.Create` | `{ "OrderItems": [{ "ItemId": long, "Quantity": int, "Name"?: string }] }` | `{ "Order": Order, "OrderItems": OrderItem[] }` |
| Мои заказы | `SportMax.Client.User.Order.Query` | `{ "Statuses"?: string[], "Limit"?: number }` | `{ "Orders": Order[] }` |
| Детали заказа | `SportMax.Client.User.Order.Get` | `{ "Id": long }` | `{ "Order": Order, "OrderItems": OrderItem[] }` |

**Реляционное расширение (по необходимости):** отдельный процесс позиций, например `SportMax.Client.User.Order.OrderItem.Query`, если не возвращать строки в составе `Order.Get`.

---

## Meal (CRUD: `Meal`)

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| Список приёмов пищи | `SportMax.Client.User.Meal.Query` | `{ "Date"?: DateTime, "From"?: DateTime, "To"?: DateTime, "Limit"?: number }` | `{ "Meals": Meal[] }` |
| Добавить | `SportMax.Client.User.Meal.Add` | см. `UserMealAddRequest` | `{ "Meal": Meal }` |
| Удалить | `SportMax.Client.User.Meal.Delete` | `{ "Id": long }` | `{ "Ok": true }` |

---

## BodyAnalysis (CRUD: `BodyAnalysis`)

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| История | `SportMax.Client.User.BodyAnalysis.Query` | `{ "From"?: DateTime, "To"?: DateTime, "Limit"?: number }` | `{ "Items": BodyAnalysis[] }` |
| Добавить замер | `SportMax.Client.User.BodyAnalysis.Add` | см. `BodyAnalysisAddRequest` | `{ "Item": BodyAnalysis }` |

---

## PushSubscription (CRUD: `PushSubscription`)

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| Подписать устройство | `SportMax.Client.User.PushSubscription.Add` | `{ "Endpoint", "P256dh", "Auth", "ExpirationTime"? }` | `{ "Ok": true }` |
| Отписать | `SportMax.Client.User.PushSubscription.Delete` | `{ "Endpoint": string }` | `{ "Ok": true }` |

---

## Promo (CRUD: `Promo`)

| Операция | WFM ProcessName | InitialData | Result |
|---|---|---|---|
| Все промо | `SportMax.Client.Promo.GetAll` | `{ "Limit"?: number }` | `{ "Promos": Promo[] }` *(в WFM для ЛК — только `IsActive == true`)* |
| Промо с фильтрами | `SportMax.Client.Promo.Query` | `{ "Slug"?: string, "IsActive"?: bool, "Limit"?: number }` | `{ "Promos": Promo[] }` *(по одному slug обычно 0 или 1 строка — на клиенте `Promos[0]`)* |

---

## Common (SubProcess, примеры)

| Назначение | WFM ProcessName (план) |
|---|---|
| Пользователь по сессии | `SportMax.Common.User.Get` |

---

## Реализация в WFM

1. Для списков предпочтительно **CRUD `QueryFilter`** (без пустого `Filter`, если фильтра нет).
2. Процессы **`SportMax.Client.*`** обязаны уважать **контекст текущего пользователя** (не доверять подделанному `UserId` с клиента).
3. Процессы **`SportMax.Admin.*`** — отдельные права и сценарии.
