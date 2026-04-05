# План внедрения WFM-процессов (SportMax.Client)

**Статус Фазы 1:** **завершена** (каталоги и расписание, только чтение): процессы WFM по чеклисту + интеграция в `new-site` — экраны `/schedule`, `/prices`, ЛК (расписание, тренеры, магазин, промо и смежные блоки). Подробные нюансы клиента: правило Cursor [`sportmax-client-wfm-pitfalls.mdc`](../../.cursor/rules/sportmax-client-wfm-pitfalls.mdc).

**Статус Фазы 2:** **завершена** (данные текущего пользователя: профиль, подписка, визиты, записи, питание, заказы, замеры, отзывы о тренере) — см. таблицу ниже; детали контрактов в [WS_WFM_API_TABLE.md](./WS_WFM_API_TABLE.md).

**Статус Фазы 3:** **завершена** (мутации ЛК: запись/отмена брони, питание, заказ, отзыв, замеры, пакет ПТ, push-подписки) — см. таблицу ниже; контракты и скрипты публикации без изменения.

Чеклист для поэтапной реализации процессов под **личный кабинет**. Имена процессов и контракты (`InitialData` / `Result`) совпадают с `ApiMethod` и типами `…Request` / `…Response` в `src/lib/ws-api-models.ts`. Детальная таблица: [WS_WFM_API_TABLE.md](./WS_WFM_API_TABLE.md).

### Репозиторий WFM (процессы, правила, tools)

Исходники конструктора процессов, типовые паттерны CRUD/тестов и CLI лежат в отдельном репозитории:

- **Корень:** `C:\Users\borus\Documents\ProjectsNewSal\wfm`
- **Правила Cursor (паттерны процессов, webdata, тесты):** `C:\Users\borus\Documents\ProjectsNewSal\wfm\.cursor\rules\` — в частности `wfm-processes-crud-conventions.mdc`, `wfm-process-testing.mdc`, `wfm-processes-stage-patterns.mdc`, `wfm-tools-publish-webdata.mdc`
- **Инструменты публикации / утилиты:** `C:\Users\borus\Documents\ProjectsNewSal\wfm\WFM.Tools\` (см. `wfm-tools.config.sample.json`)

В этом репозитории (sportmax) для выгрузки конфигов в сторону WFM при необходимости см. `tools/wfm-config-exporter/`.

**Как вести файл:** в колонке «Статус» отмечайте `—` | `В работе` | `Готово` | `Тест` (есть `{ProcessName}Test`). При необходимости добавляйте заметки в «Комментарий».

**Важно:** **`Готово` = процесс WFM на сервере реализован** (дерево/шаги, `InitialData`/`Result` совпадают с контрактом и реально отрабатывают в нужном окружении), а не «на фронте уже вызывают `ApiMethod`». Готовность клиента опционально укажите в «Комментарий» (например: *клиент: экран X*).

---

## Предварительные условия

| Шаг | Статус | Комментарий |
|-----|--------|-------------|
| CRUD-модели в конфиге окружения для всех задействованных сущностей | Готово | см. `CRUD_MODELS_BACKEND.md` |
| Общий SubProcess: `SportMax.Common.User.Get` (или аналог) по сессии / AuthId → UserId | Готово | `SportMaxCommonUserGet.cs` + `SportMaxCommonUserGetTest.cs`; сессия `AuthId` → CRUD `User` по `QueryFilter`. |
| FPH / auth: маршрутизация `sendRequest` → `WFM.Execute` с нужным `ProcessName` | — | |

---

## Фаза 0 — инфраструктура

| Шаг | Статус | Комментарий |
|-----|--------|-------------|
| Правила нейминга и дерево: `.cursor/rules/wfm-process-naming-sportmax.mdc` | Готово | Client / Admin / Common |
| Типы и строки процессов на фронте: `ws-api-models.ts` | Готово | `SportMax.Client.*` |
| Сид справочников CRUD (стенд) | Готово | `SportMax.Common.Catalog.Seed` — `SportMaxCommonCatalogSeed.cs`, кейс `send-exec-sportmax-common-catalog-seed.case.json`. Повторный запуск дублирует строки. |

---

## Фаза 1 — каталоги и расписание (только чтение)

| ProcessName (WFM) | Статус | Комментарий |
|---------------------|--------|-------------|
| `SportMax.Client.SubscriptionPlan.GetAll` | Готово | Только `Limit`. WFM: `SportMaxClientSubscriptionPlanGetAll.cs` + `…GetAllTest`. Кейс: `send-exec-sportmax-subscriptionplan-getall.case.json`. Клиент: ЛК (полный список планов). |
| `SportMax.Client.SubscriptionPlan.Query` | Готово | Фильтр `Types[]` (In по полю `Type`) + `Limit`. WFM: `SportMaxClientSubscriptionPlanQuery.cs` + `…QueryTest`. Клиент: `/prices`, ЛК абонементы. |
| `SportMax.Client.Trainer.GetAll` | Готово | Только `Limit`. WFM: `SportMaxClientTrainerGetAll.cs` + `…GetAllTest`. Кейсы: `…-trainer-getall*.case.json`. Клиент: `/schedule`, ЛК расписание. |
| `SportMax.Client.Trainer.Query` | Готово | Опционально `IsPersonal` + `Limit`; без `IsPersonal` — без фильтра по флагу. WFM: `SportMaxClientTrainerQuery.cs` + `…QueryTest`. Полный каталог и сплит по ролям — `Trainer.GetAll` + клиент. |
| `SportMax.Client.Trainer.Get` | Готово | WFM: `SportMaxClientTrainerGet.cs` + `SportMaxClientTrainerGetTest.cs`. Кейсы: `send-exec-sportmax-trainer-get.case.json` / `…-get-test.case.json`. Клиент: ЛК карточка тренера (`trainers/[id]`). |
| `SportMax.Client.WorkoutType.GetAll` | Готово | Только `Limit`. WFM: `SportMaxClientWorkoutTypeGetAll.cs` + `…GetAllTest`. Кейс: `send-exec-sportmax-workouttype-getall.case.json`. Клиент: `/schedule`, ЛК. |
| `SportMax.Client.Room.GetAll` | Готово | Только `Limit`. WFM: `SportMaxClientRoomGetAll.cs` + `…GetAllTest`. Кейс: `send-exec-sportmax-room-getall.case.json`. Клиент: `/schedule`, ЛК. |
| `SportMax.Client.ScheduleSlot.Query` | Готово | **Query** по `Date` (+ опционально `Limit`). Имя домена = CRUD `ScheduleSlot`. WFM: `SportMaxClientScheduleSlotQuery.cs` + `…QueryTest`. Кейс: `send-exec-sportmax-schedule-slot-query.case.json`. На клиенте ответ маппится из полей CRUD (`StartTime`, `MaxSpots`, …), см. `scheduleSlotFromApi.ts`. |
| `SportMax.Client.ShopItem.GetAll` | Готово | Только `Limit`; в WFM для ЛК — `IsActive == true`. WFM: `SportMaxClientShopItemGetAll.cs` + `…GetAllTest`. Кейс: `send-exec-sportmax-shopitem-getall.case.json`. |
| `SportMax.Client.ShopItem.Query` | Готово | `Categories[]` → In по `Category`; опционально `IsService`, `IsActive`, `Limit`. WFM: `SportMaxClientShopItemQuery.cs` + `…QueryTest`. Кейс: `send-exec-sportmax-shopitem-query.case.json`. |
| `SportMax.Client.Promo.GetAll` | Готово | Только `Limit`; в WFM — только `IsActive == true`. WFM: `SportMaxClientPromoGetAll.cs` + `…GetAllTest`. Кейс: `send-exec-sportmax-promo-getall.case.json`. |
| `SportMax.Client.Promo.Query` | Готово | Опционально `Slug`, `IsActive`, `Limit` (по slug — тот же процесс, ответ `Promos[]`). WFM: `SportMaxClientPromoQuery.cs` + `…QueryTest` / `…QuerySlugTest`. Кейсы: `send-exec-sportmax-promo-query.case.json`, `…-promo-query-slug.case.json`. |

---

## Фаза 2 — данные текущего пользователя (чтение / частично запись профиля)

Процессы проверены на стенде (publish + `send-exec` / сценарии ЛК).

| ProcessName (WFM) | Статус | Комментарий |
|---------------------|--------|-------------|
| `SportMax.Client.User.Profile.Get` | Готово | WFM: `SportMaxClientUserProfileGet.cs` + `SportMaxClientUserProfileGetTest.cs`. Клиент: `userProfileGet()`. |
| `SportMax.Client.User.Profile.Update` | Готово | WFM: `SportMaxClientUserProfileUpdate.cs` + `SportMaxClientUserProfileUpdateTest.cs`. |
| `SportMax.Client.User.Subscription.Current.Get` | Готово | WFM: `SportMaxClientUserSubscriptionCurrentGet.cs` + `…Subscription.Current.GetTest.cs`. Активная подписка (`IsActive`), при нескольких — с макс. `EndDate`. Ответ: `StartsAt`/`EndsAt`/`Status` из CRUD. |
| `SportMax.Client.User.Visit.Stats.Get` | Готово | WFM: `SportMaxClientUserVisitStatsGet.cs` + `…Visit.Stats.GetTest.cs`. `ThisMonth`/`Total` по CRUD `Visit.Date`. |
| `SportMax.Client.User.Visit.Query` | Готово | WFM: `SportMaxClientUserVisitQuery.cs`. CRUD `Date` → `VisitDate` в ответе. Фильтры: `Month`/`Year` или `From`/`To`, `Limit`. |
| `SportMax.Client.User.Booking.Query` | Готово | WFM: `SportMaxClientUserBookingQuery.cs`. Фильтр `WorkoutDate` по `From`/`To`. |
| `SportMax.Client.User.PersonalTrainingPackage.Get` | Готово | WFM: `SportMaxClientUserPersonalTrainingPackageGet.cs`. Приоритет пакетов с `SessionsLeft > 0`, иначе последняя покупка; `UsedSessions` = `TotalSessions - SessionsLeft`. |
| `SportMax.Client.User.Meal.Query` | Готово | WFM: `SportMaxClientUserMealQuery.cs`. День `Date` (ISO) или интервал `From`/`To` по полю `Date`. |
| `SportMax.Client.User.Order.Query` | Готово | WFM: `SportMaxClientUserOrderQuery.cs`. Опционально `Statuses[]` → `In`. `CreatedAt` → `Created` в строках. |
| `SportMax.Client.User.Order.Get` | Готово | WFM: `SportMaxClientUserOrderGet.cs`. Проверка `Order.UserId`; позиции `OrderItem` по `OrderId`. |
| `SportMax.Client.User.BodyAnalysis.Query` | Готово | WFM: `SportMaxClientUserBodyAnalysisQuery.cs`. Интервал по полю `Date`. |
| `SportMax.Client.Trainer.Review.Query` | Готово | WFM: `SportMaxClientTrainerReviewQuery.cs` + `SportMaxClientTrainerReviewQueryTest.cs`. Кейс: `send-exec-sportmax-phase2-trainer-review-query-test.case.json`. `CreatedAt` → `Created`. |

---

## Фаза 3 — мутации (запись, отмены, покупки)

Процессы проверены на стенде (publish + сценарии ЛК / `send-exec` по необходимости).

Публикация (репозиторий sportmax): `tools/publish-sportmax-phase3-processes.ps1` — основные процессы; `tools/publish-sportmax-phase3-remaining.ps1` — `*Test` Фазы 3 + `Order.Create` + `Order.CreateTest`. При **AssemblySource token not found** на Upsert — правка конфига/токена сборки WFM, затем повторная публикация затронутых `.cs`.

| ProcessName (WFM) | Статус | Комментарий |
|---------------------|--------|-------------|
| `SportMax.Client.User.Booking.Add` | Готово | WFM: `SportMaxClientUserBookingAdd.cs` + `…BookingAddTest.cs`. |
| `SportMax.Client.User.Booking.Cancel` | Готово | WFM: `SportMaxClientUserBookingCancel.cs` + `…BookingCancelTest.cs`. |
| `SportMax.Client.User.Meal.Add` | Готово | WFM: `SportMaxClientUserMealAdd.cs` + `…MealAddTest.cs`. |
| `SportMax.Client.User.Meal.Delete` | Готово | WFM: `SportMaxClientUserMealDelete.cs` + `…MealDeleteTest.cs`. |
| `SportMax.Client.User.Order.Create` | Готово | WFM: `SportMaxClientUserOrderCreate.cs` + `…OrderCreateTest.cs`. Цены из активных `ShopItem`; заказ `pending`; вход `OrderItems` (+ `Name` для сообщений). |
| `SportMax.Client.Trainer.Review.Add` | Готово | WFM: `SportMaxClientTrainerReviewAdd.cs` + `…TrainerReviewAddTest.cs`. |
| `SportMax.Client.User.BodyAnalysis.Add` | Готово | WFM: `SportMaxClientUserBodyAnalysisAdd.cs` + `…BodyAnalysisAddTest.cs`. |
| `SportMax.Client.User.PersonalTrainingPackage.Purchase` | Готово | WFM: `SportMaxClientUserPersonalTrainingPackagePurchase.cs` + `…PurchaseTest.cs`. |
| `SportMax.Client.User.PushSubscription.Add` | Готово | WFM: `SportMaxClientUserPushSubscriptionAdd.cs` + `…PushSubscriptionAddTest.cs`. Upsert по `UserId`+`Endpoint`. |
| `SportMax.Client.User.PushSubscription.Delete` | Готово | WFM: `SportMaxClientUserPushSubscriptionDelete.cs` + `…PushSubscriptionDeleteTest.cs`. Идемпотентно, если строки нет. |

---

## Фаза 4 — админка (отдельный контур)

Реализуются под **`SportMax.Admin.*`**, когда появится админ-клиент. Примеры целевых имён (не в `ApiMethod` ЛК):

| ProcessName (черновик) | Статус | Комментарий |
|------------------------|--------|-------------|
| `SportMax.Admin.Subscription.Query` | — | все подписки |
| `SportMax.Admin.SubscriptionPlan.Query` | — | все планы |

---

## Напоминания по реализации

- Списки в CRUD: **`QueryFilter`**, без пустого `Filter`, если фильтра нет (правила WFM).
- Клиентские процессы **`SportMax.Client.User.*`**: данные только в контексте **текущего пользователя** из сессии; не доверять `UserId` с клиента.
- Тесты: процесс **`{ИмяЦелевогоПроцесса}Test`**, схема seed → Sub → Transform (assert) → cleanup (см. правила WFM в репозитории wfm).

---

## Журнал (по желанию)

| Дата | Что сделано |
|------|-------------|
| 2026-04-02 | **Фаза 1 закрыта** (клиент + чеклист процессов выше). Зафиксированы нюансы в `.cursor/rules/sportmax-client-wfm-pitfalls.mdc` (расписание/CRUD, Next.js 16 `params`, магазин, принцип «не дергать все API ради покрытия»). |
| 2026-04-02 | CRUD-модели заведены на сервере; старт работ по WFM-процессам. |
| 2026-04-02 | Клиент под Фазу 1: `/schedule`, `/prices`; ЛК-расписание — имена тренеров через `Trainer.GetAll`. WFM по строкам Фазы 1 в чеклисте не отмечены «Готово» до реализации на сервере. |
| 2026-04-02 | WFM: черновик процесса `SportMax.Client.SubscriptionPlan.GetAll` + `…GetAllTest` в репозитории `ProjectsNewSal/wfm` (см. строку Фазы 1). |
| 2026-04-02 | WFM: `SportMax.Client.Trainer.GetAll` + `…GetAllTest`, publish `--webdata-auto`, `send-exec` тест — `Ok: true`. |
| 2026-04-02 | Договорённость: **GetAll** без полей-фильтров (только лимит), фильтры — **Query**. WFM + фронт: `SubscriptionPlan` / `Trainer`; контракты `ShopItem` / `Promo` в `ws-api-models`. |
| 2026-04-02 | **Query**: строковые критерии массивами (`Types`, `Categories`, `Statuses`, …); **`boolean`** — одно опциональное поле (нет в запросе — без фильтра по признаку). |
| 2026-04-02 | Клиентские `SubscriptionPlan.GetAll` / `…Query`: на WFM всегда `IsActive == true`. В CRUD добавлено поле `IsActive` у `SubscriptionPlan`; без колонки в БД выборка будет пустой — нужна миграция. |
| 2026-04-02 | WFM: `SportMax.Client.Trainer.Get` + `…GetTest` (CRUD Get по `Id`). |
| 2026-04-02 | WFM (Фаза 1, остаток): `WorkoutType.GetAll`, `Room.GetAll`, `ScheduleSlot.Query`, `ShopItem.GetAll` / `ShopItem.Query`, `Promo.GetAll` / `Promo.Query` + тест-процессы; примеры `send-exec-sportmax-*.case.json` в `WFM.Tools/Examples`. Публикация на сервер: `WFM.Tools` → `publish --webdata-auto --no-webdata-cs` по каждому `.cs`. |
| 2026-04-02 | Нейминг: **Get** — одна запись по `Id`; **GetList** — по `Ids`; **Query** — списки с фильтрами. `Schedule.Get` → `ScheduleSlot.Query`; slug промо — в `Promo.Query` (`Slug?`), не отдельный Get. |
| 2026-04-02 | **Фаза 2, старт:** `User.Profile.Get` — убран дубликат процесса в WFM (`123.cs`), финальная версия в `SportMaxClientUserProfileGet.cs`; добавлен `SportMaxClientUserProfileGetTest.cs`. Сборка `WFM.Sources` — Ok. Дальше: publish процессов на сервер и прогон теста. |
| 2026-04-02 | **Фаза 2 (репозиторий WFM):** реализованы все процессы из таблицы Фазы 2 — `Subscription.Current.Get`, `Visit.Stats.Get` / `Visit.Query`, `Booking.Query`, `PersonalTrainingPackage.Get`, `Meal.Query`, `Order.Query` / `Order.Get`, `BodyAnalysis.Query`, `Trainer.Review.Query`; тест-процессы: `…Subscription.Current.GetTest`, `…Visit.Stats.GetTest`, `…Trainer.Review.QueryTest` (+ уже существующие Profile / Profile.Update). Сборка `WFM.Sources` — Ok. Дальше: `WFM.Tools` publish на стенд и `send-exec` по чеклисту. |
| 2026-04-02 | **Фаза 2 закрыта:** все строки чеклиста Фазы 2 отмечены «Готово» после проверки процессов на стенде. |
| 2026-04-02 | **Фаза 3 (репозиторий WFM):** добавлены все процессы мутаций из таблицы Фазы 3 + `*Test`; сборка `WFM.Sources` Ok; публикация: `tools/publish-sportmax-phase3-processes.ps1`. |
| 2026-04-02 | **Фаза 3 закрыта:** все строки чеклиста Фазы 3 отмечены «Готово» после проверки на стенде; доработки `Order.Create` (валидация, `OrderItems`, правки WFM Core при необходимости). |
