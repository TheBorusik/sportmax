## CRUDModel конфиги для backend (черновик)

Этот файл — **черновая генерация CRUD-конфигов моделей** в формате `CRUDModel` (как в `CRUDModels / config_crud_models`) на основании описания из `DATABASE_AND_BACKEND.md`.

### Принятые соглашения (как в нашей экосистеме)

- **Primary key**: `Id` типа **`long`** почти везде. Исключение: **Profile** — PK = **`UserId`** (1:1 с `User`, без отдельного `Id`).
- **Identity**: `true` (Id генерируется на стороне БД/хендлера), кроме **Profile** (`Identity`: `false`, ключ задаётся из `User`).
- **`User.AuthId`**: обязательный **`long`** — идентификатор пользователя на **auth-сервере** (сессия кладёт `AuthId`); доменный **`User.Id`** суррогатный, **не совпадает** с `AuthId`. Уникальность `AuthId` задаётся на БД/индексом. Резолв «текущего пользователя»: `QueryFilter` по `AuthId` = значение из сессии (процесс **`SportMax.Common.User.Get`** или аналог).
- **Type**: по умолчанию `Simple` (если не оговорено иначе).
- **Relations** из Prisma не переносятся в CRUDModel напрямую — только скалярные поля и FK (`UserId`, `TrainerId`, ...).
- **Table/ServiceType**: имена ниже — **предложения**, их нужно согласовать с реальной схемой БД/сервисами.

---

### JSON: CRUDModel[] (PK = long)

```json
[
  {
    "Name": "User",
    "Table": "sportmax.users",
    "ConfigTable": "",
    "ServiceType": "Users",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "AuthId", "Type": "long", "IsRequired": true },
      { "Name": "Phone", "Type": "string", "IsRequired": true },
      { "Name": "Email", "Type": "string", "IsRequired": false },
      { "Name": "Name", "Type": "string", "IsRequired": true },
      { "Name": "PasswordHash", "Type": "string", "IsRequired": false },
      { "Name": "CreatedAt", "Type": "DateTime", "IsRequired": true },
      { "Name": "UpdatedAt", "Type": "DateTime", "IsRequired": true },
      { "Name": "LastLoginAt", "Type": "DateTime?", "IsRequired": false }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "Profile",
    "Table": "sportmax.profiles",
    "ConfigTable": "",
    "ServiceType": "Profiles",
    "KeyName": "UserId",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": false,
    "Properties": [
      { "Name": "BirthDate", "Type": "DateTime?", "IsRequired": false },
      { "Name": "Gender", "Type": "string", "IsRequired": false },
      { "Name": "Family", "Type": "string", "IsRequired": false },
      { "Name": "Car", "Type": "string", "IsRequired": false },
      { "Name": "Weight", "Type": "decimal?", "IsRequired": false },
      { "Name": "Height", "Type": "decimal?", "IsRequired": false },
      { "Name": "City", "Type": "string", "IsRequired": false },
      { "Name": "Address", "Type": "string", "IsRequired": false },
      { "Name": "CreatedAt", "Type": "DateTime", "IsRequired": true },
      { "Name": "UpdatedAt", "Type": "DateTime", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "SubscriptionPlan",
    "Table": "sportmax.subscription_plans",
    "ConfigTable": "",
    "ServiceType": "SubscriptionPlans",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "Name", "Type": "string", "IsRequired": true },
      { "Name": "Type", "Type": "string", "IsRequired": true },
      { "Name": "Price", "Type": "int", "IsRequired": true },
      { "Name": "IsActive", "Type": "bool", "IsRequired": true },
      { "Name": "Duration", "Type": "int?", "IsRequired": false },
      { "Name": "Visits", "Type": "int?", "IsRequired": false },
      { "Name": "TimeLimit", "Type": "string", "IsRequired": false },
      { "Name": "Description", "Type": "string", "IsRequired": false }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "Subscription",
    "Table": "sportmax.subscriptions",
    "ConfigTable": "",
    "ServiceType": "Subscriptions",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "UserId", "Type": "long", "IsRequired": true },
      { "Name": "PlanId", "Type": "long", "IsRequired": true },
      { "Name": "StartDate", "Type": "DateTime", "IsRequired": true },
      { "Name": "EndDate", "Type": "DateTime", "IsRequired": true },
      { "Name": "VisitsLeft", "Type": "int?", "IsRequired": false },
      { "Name": "IsActive", "Type": "bool", "IsRequired": true },
      { "Name": "AutoRenew", "Type": "bool", "IsRequired": true },
      { "Name": "CreatedAt", "Type": "DateTime", "IsRequired": true },
      { "Name": "UpdatedAt", "Type": "DateTime", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "Trainer",
    "Table": "sportmax.trainers",
    "ConfigTable": "",
    "ServiceType": "Trainers",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "Name", "Type": "string", "IsRequired": true },
      { "Name": "Specialization", "Type": "string", "IsRequired": true },
      { "Name": "Experience", "Type": "string", "IsRequired": true },
      { "Name": "Description", "Type": "string", "IsRequired": true },
      { "Name": "PhotoUrl", "Type": "string", "IsRequired": false },
      { "Name": "Rating", "Type": "decimal", "IsRequired": true },
      { "Name": "ReviewsCount", "Type": "int", "IsRequired": true },
      { "Name": "IsPersonal", "Type": "bool", "IsRequired": true },
      { "Name": "PricePerSession", "Type": "int?", "IsRequired": false },
      { "Name": "SortOrder", "Type": "int", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "TrainerReview",
    "Table": "sportmax.trainer_reviews",
    "ConfigTable": "",
    "ServiceType": "TrainerReviews",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "TrainerId", "Type": "long", "IsRequired": true },
      { "Name": "UserId", "Type": "long", "IsRequired": true },
      { "Name": "Author", "Type": "string", "IsRequired": true },
      { "Name": "Rating", "Type": "int", "IsRequired": true },
      { "Name": "Text", "Type": "string", "IsRequired": true },
      { "Name": "CreatedAt", "Type": "DateTime", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "PersonalTrainingPackage",
    "Table": "sportmax.personal_training_packages",
    "ConfigTable": "",
    "ServiceType": "PersonalTrainingPackages",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "UserId", "Type": "long", "IsRequired": true },
      { "Name": "TrainerId", "Type": "long", "IsRequired": true },
      { "Name": "PackageName", "Type": "string", "IsRequired": true },
      { "Name": "TotalSessions", "Type": "int", "IsRequired": true },
      { "Name": "SessionsLeft", "Type": "int", "IsRequired": true },
      { "Name": "PurchasedAt", "Type": "DateTime", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "WorkoutType",
    "Table": "sportmax.workout_types",
    "ConfigTable": "",
    "ServiceType": "WorkoutTypes",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "Name", "Type": "string", "IsRequired": true },
      { "Name": "Description", "Type": "string", "IsRequired": false },
      { "Name": "Duration", "Type": "int", "IsRequired": true },
      { "Name": "ImageSeed", "Type": "string", "IsRequired": false }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "Room",
    "Table": "sportmax.rooms",
    "ConfigTable": "",
    "ServiceType": "Rooms",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "Name", "Type": "string", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "ScheduleSlot",
    "Table": "sportmax.schedule_slots",
    "ConfigTable": "",
    "ServiceType": "ScheduleSlots",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "WorkoutTypeId", "Type": "long", "IsRequired": true },
      { "Name": "TrainerId", "Type": "long", "IsRequired": true },
      { "Name": "RoomId", "Type": "long", "IsRequired": true },
      { "Name": "DayOfWeek", "Type": "int", "IsRequired": true },
      { "Name": "StartTime", "Type": "string", "IsRequired": true },
      { "Name": "MaxSpots", "Type": "int", "IsRequired": true },
      { "Name": "RegistrationOpensDays", "Type": "int", "IsRequired": true },
      { "Name": "RegistrationClosesMinutes", "Type": "int", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "Booking",
    "Table": "sportmax.bookings",
    "ConfigTable": "",
    "ServiceType": "Bookings",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "UserId", "Type": "long", "IsRequired": true },
      { "Name": "SlotId", "Type": "long", "IsRequired": true },
      { "Name": "WorkoutDate", "Type": "DateTime", "IsRequired": true },
      { "Name": "Status", "Type": "string", "IsRequired": true },
      { "Name": "CreatedAt", "Type": "DateTime", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "Visit",
    "Table": "sportmax.visits",
    "ConfigTable": "",
    "ServiceType": "Visits",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "UserId", "Type": "long", "IsRequired": true },
      { "Name": "Date", "Type": "DateTime", "IsRequired": true },
      { "Name": "Time", "Type": "string", "IsRequired": false },
      { "Name": "Type", "Type": "string", "IsRequired": false },
      { "Name": "Source", "Type": "string", "IsRequired": false }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "ShopItem",
    "Table": "sportmax.shop_items",
    "ConfigTable": "",
    "ServiceType": "ShopItems",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "Slug", "Type": "string", "IsRequired": true },
      { "Name": "Name", "Type": "string", "IsRequired": true },
      { "Name": "Description", "Type": "string", "IsRequired": false },
      { "Name": "Price", "Type": "int", "IsRequired": true },
      { "Name": "Category", "Type": "string", "IsRequired": true },
      { "Name": "IsService", "Type": "bool", "IsRequired": true },
      { "Name": "IsActive", "Type": "bool", "IsRequired": true },
      { "Name": "SortOrder", "Type": "int", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "Order",
    "Table": "sportmax.orders",
    "ConfigTable": "",
    "ServiceType": "Orders",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "UserId", "Type": "long", "IsRequired": true },
      { "Name": "Status", "Type": "string", "IsRequired": true },
      { "Name": "Total", "Type": "int", "IsRequired": true },
      { "Name": "CreatedAt", "Type": "DateTime", "IsRequired": true },
      { "Name": "PaidAt", "Type": "DateTime?", "IsRequired": false }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "OrderItem",
    "Table": "sportmax.order_items",
    "ConfigTable": "",
    "ServiceType": "OrderItems",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "OrderId", "Type": "long", "IsRequired": true },
      { "Name": "ItemId", "Type": "long", "IsRequired": true },
      { "Name": "Quantity", "Type": "int", "IsRequired": true },
      { "Name": "Price", "Type": "int", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "BodyAnalysis",
    "Table": "sportmax.body_analyses",
    "ConfigTable": "",
    "ServiceType": "BodyAnalyses",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "UserId", "Type": "long", "IsRequired": true },
      { "Name": "Date", "Type": "DateTime", "IsRequired": true },
      { "Name": "Gender", "Type": "string", "IsRequired": true },
      { "Name": "Weight", "Type": "decimal", "IsRequired": true },
      { "Name": "Height", "Type": "decimal", "IsRequired": true },
      { "Name": "BodyFat", "Type": "decimal", "IsRequired": true },
      { "Name": "MuscleMass", "Type": "decimal", "IsRequired": true },
      { "Name": "Water", "Type": "decimal", "IsRequired": true },
      { "Name": "BoneMass", "Type": "decimal", "IsRequired": true },
      { "Name": "VisceralFat", "Type": "decimal", "IsRequired": true },
      { "Name": "Bmi", "Type": "decimal", "IsRequired": true },
      { "Name": "CreatedAt", "Type": "DateTime", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "Meal",
    "Table": "sportmax.meals",
    "ConfigTable": "",
    "ServiceType": "Meals",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "UserId", "Type": "long", "IsRequired": true },
      { "Name": "Date", "Type": "DateTime", "IsRequired": true },
      { "Name": "Type", "Type": "string", "IsRequired": true },
      { "Name": "Time", "Type": "string", "IsRequired": true },
      { "Name": "Name", "Type": "string", "IsRequired": true },
      { "Name": "Calories", "Type": "int?", "IsRequired": false },
      { "Name": "CreatedAt", "Type": "DateTime", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "PushSubscription",
    "Table": "sportmax.push_subscriptions",
    "ConfigTable": "",
    "ServiceType": "PushSubscriptions",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "UserId", "Type": "long", "IsRequired": true },
      { "Name": "Endpoint", "Type": "string", "IsRequired": true },
      { "Name": "P256dh", "Type": "string", "IsRequired": true },
      { "Name": "Auth", "Type": "string", "IsRequired": true },
      { "Name": "ExpirationTime", "Type": "DateTime?", "IsRequired": false },
      { "Name": "CreatedAt", "Type": "DateTime", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  },
  {
    "Name": "Promo",
    "Table": "sportmax.promos",
    "ConfigTable": "",
    "ServiceType": "Promos",
    "KeyName": "Id",
    "KeyType": "long",
    "Type": "Simple",
    "Identity": true,
    "Properties": [
      { "Name": "Slug", "Type": "string", "IsRequired": true },
      { "Name": "Title", "Type": "string", "IsRequired": true },
      { "Name": "Description", "Type": "string", "IsRequired": false },
      { "Name": "ImageUrl", "Type": "string", "IsRequired": false },
      { "Name": "Link", "Type": "string", "IsRequired": false },
      { "Name": "IsActive", "Type": "bool", "IsRequired": true },
      { "Name": "StartAt", "Type": "DateTime?", "IsRequired": false },
      { "Name": "EndAt", "Type": "DateTime?", "IsRequired": false },
      { "Name": "CreatedAt", "Type": "DateTime", "IsRequired": true }
    ],
    "Handlers": ["Add","AddList","Delete","DeleteAll","DeleteList","Get","GetAll","GetList","QueryFilter","Update","UpdateList"]
  }
]
```

