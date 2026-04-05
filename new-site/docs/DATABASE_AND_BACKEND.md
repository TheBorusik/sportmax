# Модели базы данных и Backend API — Sportmax

## Рекомендуемый стек

- **БД:** PostgreSQL (или SQLite для MVP)
- **ORM:** Prisma
- **Backend:** Next.js Route Handlers (API Routes) или отдельный Nest/Fastify
- **Auth:** JWT + refresh tokens, или NextAuth.js

---

## 1. Сущности и таблицы

### 1.1 User (Пользователь)

В конфиге **CRUD / WFM** у `User` суррогатный **`Id: long`** и обязательный **`AuthId: long`** (уникальный), совпадающий с идентификатором на auth-сервере; см. `CRUD_MODELS_BACKEND.md`. Ниже — исторический Prisma-черновик (типы могут отличаться после выравнивания со схемой).

```prisma
model User {
  id            String   @id @default(cuid())
  authId        BigInt   @unique // ID на auth-сервере; доменный PK — id (или long в CRUD)
  phone         String   @unique
  email         String?
  name          String
  passwordHash  String?  // для будущей регистрации с паролем
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  lastLoginAt   DateTime?

  profile       Profile?
  subscription  Subscription[]
  visits        Visit[]
  bookings      Booking[]
  orders        Order[]
  bodyAnalyses  BodyAnalysis[]
  meals         Meal[]
  pushSubs      PushSubscription[]
}
```

---

### 1.2 Profile (Профиль — расширенные данные)

```prisma
model Profile {
  id        String   @id @default(cuid())
  userId    String   @unique
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  birthDate DateTime?
  gender    String?  // male | female
  family    String?
  car       String?
  weight    Decimal?
  height    Decimal?
  city      String?
  address   String?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

### 1.3 SubscriptionPlan (Тарифы абонементов)

```prisma
model SubscriptionPlan {
  id          String   @id @default(cuid())
  name        String
  type        String   // daytime | full | punch
  price       Int      // копейки
  duration    Int?     // дней (для дневных/полных)
  visits      Int?     // для punch-карт
  timeLimit   String?  // "17:00" для дневных
  description String?

  subscriptions Subscription[]
}
```

---

### 1.4 Subscription (Активный абонемент пользователя)

```prisma
model Subscription {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  planId        String
  plan          SubscriptionPlan @relation(fields: [planId], references: [id])

  startDate     DateTime
  endDate       DateTime
  visitsLeft    Int?     // для punch
  isActive      Boolean  @default(true)
  autoRenew     Boolean  @default(false)

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  @@index([userId, isActive])
}
```

---

### 1.5 Trainer (Тренер)

```prisma
model Trainer {
  id             String   @id @default(cuid())
  name           String
  specialization String
  experience     String
  description    String
  photoUrl       String?
  rating         Decimal  @default(0)
  reviewsCount   Int      @default(0)
  isPersonal     Boolean
  pricePerSession Int?    // копейки
  sortOrder      Int      @default(0)

  reviews        TrainerReview[]
  personalPackages PersonalTrainingPackage[]
  schedule       ScheduleSlot[]
}
```

---

### 1.6 TrainerReview (Отзыв о тренере)

```prisma
model TrainerReview {
  id        String   @id @default(cuid())
  trainerId String
  trainer   Trainer  @relation(fields: [trainerId], references: [id], onDelete: Cascade)
  userId    String
  author    String   // имя (анонимизировано или из профиля)
  rating    Int
  text      String
  createdAt DateTime @default(now())

  @@index([trainerId])
}
```

---

### 1.7 PersonalTrainingPackage (Пакет персональных тренировок)

```prisma
model PersonalTrainingPackage {
  id            String   @id @default(cuid())
  userId        String
  user          User     @relation(...)
  trainerId     String
  trainer       Trainer  @relation(fields: [trainerId], references: [id])
  packageName   String
  totalSessions Int
  sessionsLeft  Int
  purchasedAt   DateTime @default(now())
}
```

---

### 1.8 WorkoutType, Room, ScheduleSlot (Расписание)

```prisma
model WorkoutType {
  id          String   @id @default(cuid())
  name        String   @unique
  description String?
  duration    Int      // минуты
  imageSeed   String?
  scheduleSlots ScheduleSlot[]
}

model Room {
  id     String @id @default(cuid())
  name   String @unique
  slots  ScheduleSlot[]
}

model ScheduleSlot {
  id           String   @id @default(cuid())
  workoutTypeId String
  workoutType  WorkoutType @relation(...)
  trainerId    String
  trainer      Trainer    @relation(...)
  roomId       String
  room         Room       @relation(...)
  dayOfWeek    Int        // 0-6 (пн-вс)
  startTime    String     // "09:00"
  maxSpots     Int
  registrationOpensDays Int @default(2)
  registrationClosesMinutes Int @default(60)

  bookings     Booking[]
}
```

---

### 1.9 Booking (Запись на тренировку)

```prisma
model Booking {
  id         String   @id @default(cuid())
  userId     String
  user       User     @relation(...)
  slotId     String
  slot       ScheduleSlot @relation(...)
  workoutDate DateTime  // дата занятия
  status     String   // confirmed | cancelled | attended
  createdAt  DateTime @default(now())

  @@unique([userId, slotId, workoutDate])
  @@index([userId])
  @@index([slotId, workoutDate])
}
```

---

### 1.10 Visit (Посещение клуба)

```prisma
model Visit {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(...)
  date      DateTime
  time      String?
  type      String?  // тип занятия или "тренажёрный зал"
  source    String?  // booking | manual | qr

  @@index([userId])
  @@index([userId, date])
}
```

---

### 1.11 ShopItem (Товар/услуга в магазине)

```prisma
model ShopItem {
  id          String   @id @default(cuid())
  slug        String   @unique
  name        String
  description String?
  price       Int      // копейки
  category    String   // Расходники | Услуги | Аксессуары | Питание
  isService   Boolean  @default(false)  // услуга (солярий) vs товар
  isActive    Boolean  @default(true)
  sortOrder   Int      @default(0)

  orderItems  OrderItem[]
}
```

---

### 1.12 Order (Заказ в магазине)

```prisma
model Order {
  id         String   @id @default(cuid())
  userId     String
  user       User     @relation(...)
  status     String   // pending | paid | fulfilled | cancelled
  total      Int      // копейки
  createdAt  DateTime @default(now())
  paidAt     DateTime?

  items      OrderItem[]
}

model OrderItem {
  id        String   @id @default(cuid())
  orderId   String
  order     Order    @relation(...)
  itemId    String
  item      ShopItem @relation(...)
  quantity  Int
  price     Int      // цена на момент заказа (копейки)
}
```

---

### 1.13 BodyAnalysis (Анализ состава тела)

```prisma
model BodyAnalysis {
  id           String   @id @default(cuid())
  userId       String
  user         User     @relation(...)
  date         DateTime
  gender       String

  weight       Decimal
  height       Decimal
  bodyFat      Decimal
  muscleMass   Decimal
  water        Decimal
  boneMass     Decimal
  visceralFat  Decimal
  bmi          Decimal

  createdAt    DateTime @default(now())

  @@index([userId])
  @@index([userId, date])
}
```

---

### 1.14 Meal (Приём пищи — дневник питания)

```prisma
model Meal {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(...)
  date      DateTime // дата приёма пищи
  type      String   // breakfast | lunch | dinner | snack
  time      String   // "08:00"
  name      String
  calories  Int?
  createdAt DateTime @default(now())

  @@index([userId])
  @@index([userId, date])
}
```

---

### 1.15 PushSubscription (Push-подписки)

```prisma
model PushSubscription {
  id             String   @id @default(cuid())
  userId         String
  user           User     @relation(...)
  endpoint       String
  p256dh         String
  auth           String
  expirationTime DateTime?
  createdAt      DateTime @default(now())

  @@unique([userId, endpoint])
  @@index([userId])
}
```

---

### 1.16 Promo (Промо-акции)

```prisma
model Promo {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  description String?
  imageUrl    String?
  link        String?
  isActive    Boolean  @default(true)
  startAt     DateTime?
  endAt       DateTime?
  createdAt   DateTime @default(now())
}
```

---

## 2. REST API Endpoints

### 2.1 Auth

| Method | Endpoint | Описание |
|--------|----------|----------|
| POST | `/api/auth/login` | Вход по телефону (OTP или пароль) |
| POST | `/api/auth/logout` | Выход |
| POST | `/api/auth/refresh` | Обновление токена |
| POST | `/api/auth/register` | Регистрация |
| GET | `/api/auth/me` | Текущий пользователь |

---

### 2.2 User & Profile

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | `/api/user/profile` | Профиль текущего пользователя |
| PATCH | `/api/user/profile` | Обновление профиля |
| GET | `/api/user/balance` | Баланс счёта |

---

### 2.3 Subscriptions

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | `/api/subscriptions/current` | Текущий активный абонемент |
| GET | `/api/subscriptions/plans` | Список тарифов |
| POST | `/api/subscriptions/purchase` | Покупка абонемента |

---

### 2.4 Schedule & Bookings

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | `/api/schedule` | Расписание (query: date, dayOfWeek) |
| GET | `/api/schedule/:slotId` | Детали слота |
| POST | `/api/bookings` | Записаться на тренировку |
| DELETE | `/api/bookings/:id` | Отменить запись |
| GET | `/api/bookings/my` | Мои записи |
| GET | `/api/schedule/registration-status` | Можно ли записаться (date, time, slotId) |

---

### 2.5 Trainers

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | `/api/trainers` | Список тренеров (query: personal, group) |
| GET | `/api/trainers/:id` | Карточка тренера |
| POST | `/api/trainers/:id/reviews` | Добавить отзыв |
| POST | `/api/trainers/packages` | Купить пакет персональных тренировок |

---

### 2.6 Visits

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | `/api/visits` | История посещений (query: month, year) |
| GET | `/api/visits/stats` | Статистика (за месяц, всего) |

---

### 2.7 Shop

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | `/api/shop/items` | Список товаров и услуг |
| POST | `/api/shop/orders` | Создать заказ (корзина → заказ) |
| GET | `/api/shop/orders` | Мои заказы |
| GET | `/api/shop/orders/:id` | Детали заказа |

---

### 2.8 Body Analysis

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | `/api/body-analysis` | История замеров |
| POST | `/api/body-analysis` | Сохранить замер |

---

### 2.9 Nutrition

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | `/api/meals` | Приёмы пищи (query: date) |
| POST | `/api/meals` | Добавить приём пищи |
| DELETE | `/api/meals/:id` | Удалить приём пищи |

---

### 2.10 QR & Online

| Method | Endpoint | Описание |
|--------|----------|----------|
| GET | `/api/qr/token` | Токен/данные для QR-кода входа |
| GET | `/api/online/count` | Количество людей в клубе (для виджета) |

---

### 2.11 Push

| Method | Endpoint | Описание |
|--------|----------|----------|
| POST | `/api/push/subscribe` | Подписаться на push (уже есть) |
| POST | `/api/push/send` | Отправить уведомление (admin) |
| DELETE | `/api/push/subscribe` | Отписаться |

---

## 3. Интеграции

- **Платёжная система:** ЮKassa, Tinkoff, Stripe
- **SMS для OTP:** SMS.ru, Twilio
- **Push:** VAPID (web-push)
- **QR:** генерация на бэкенде (например, `qrcode` npm)
