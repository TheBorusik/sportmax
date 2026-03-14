# Документация API и функций Sportmax

## Обзор проекта

Фитнес-клуб Sportmax — Next.js 16 приложение с личным кабинетом участника. Фронтенд использует Zustand для state, localStorage/sessionStorage для персистентности.

---

## 1. Хранилища (Stores) — Zustand

### 1.1 authStore (`src/stores/authStore.ts`)

| Функция | Сигнатура | Описание |
|--------|-----------|----------|
| `login` | `(phone: string, name?: string) => void` | Вход по телефону. Если name не указан, подставляется "Участник". Сохраняет в sessionStorage. |
| `logout` | `() => void` | Выход из аккаунта. Очищает user и isAuthenticated. |
| `updateUser` | `(data: Partial<Pick<User, "name" \| "phone" \| "email">>) => void` | Обновляет поля пользователя (name, phone, email). |

**Тип User:**
```ts
interface User {
  phone: string;
  name: string;
  email?: string;
}
```

**Хранение:** sessionStorage, ключ `cabinet-auth`.

---

### 1.2 profileStore (`src/stores/profileStore.ts`)

| Функция | Сигнатура | Описание |
|--------|-----------|----------|
| `updateProfile` | `(data: Partial<ProfileData>) => void` | Мержит переданные данные в profile. |

**Тип ProfileData:**
```ts
interface ProfileData {
  birthDate?: string;
  family?: string;
  car?: string;
  weight?: string;
  height?: string;
  address?: string;
  city?: string;
  gender?: string;
}
```

**Хранение:** localStorage, ключ `cabinet-profile`.

---

### 1.3 bodyAnalysisStore (`src/stores/bodyAnalysisStore.ts`)

| Функция | Сигнатура | Описание |
|--------|-----------|----------|
| `setGender` | `(g: Gender) => void` | Устанавливает пол, сбрасывает composition на дефолт. |
| `setComposition` | `(c: BodyComposition) => void` | Обновляет данные анализа тела. |
| `clearComposition` | `() => void` | Очищает composition. |
| `calcBmi` | `(weight: number, height: number) => number` | Вычисляет ИМТ (export). |

**Типы:**
```ts
type Gender = "male" | "female";

interface BodyComposition {
  weight: number;      // кг
  height: number;      // см
  bodyFat: number;     // % жира
  muscleMass: number;  // кг
  water: number;       // % воды
  boneMass: number;    // кг
  visceralFat: number; // 1-20
  bmi: number;         // ИМТ
  date: string;        // YYYY-MM-DD
}
```

**Хранение:** localStorage, ключ `cabinet-body-analysis`.

---

### 1.4 nutritionStore (`src/stores/nutritionStore.ts`)

| Функция | Сигнатура | Описание |
|--------|-----------|----------|
| `addMeal` | `(date: Date, meal: Omit<MealEntry, "id">) => void` | Добавляет приём пищи на дату. id генерируется автоматически. |
| `removeMeal` | `(date: Date, mealId: string) => void` | Удаляет приём пищи по id. |
| `dateKey` | `(d: Date) => string` | Формирует ключ YYYY-MM-DD (export). |

**Типы:**
```ts
type MealType = "breakfast" | "lunch" | "dinner" | "snack";

interface MealEntry {
  id: string;
  type: MealType;
  time: string;
  name: string;
  calories?: number;
}
```

**Хранение:** localStorage, ключ `cabinet-nutrition`.

---

### 1.5 personalTrainingStore (`src/stores/personalTrainingStore.ts`)

| Состояние | Тип | Описание |
|-----------|-----|----------|
| `package` | `PersonalTrainingPackage \| null` | Текущий пакет персональных тренировок. |

**Тип:**
```ts
interface PersonalTrainingPackage {
  trainerId: number;
  packageName: string;
  totalSessions: number;
  sessionsLeft: number;
}
```

**Хранение:** sessionStorage, ключ `cabinet-personal-training`.

---

## 2. Библиотеки (Lib)

### 2.1 scheduleRegistration (`src/lib/scheduleRegistration.ts`)

| Функция | Сигнатура | Описание |
|--------|-----------|----------|
| `getRegistrationStatus` | `(workoutDate: Date, timeStr: string) => RegistrationStatus` | Проверяет, можно ли записаться на тренировку. |

**Правила записи (МСК):**
- Запись открывается за 2 дня до тренировки в 09:00
- Запись закрывается за 1 час до начала
- Если тренировка уже идёт или прошла — запись недоступна

**Возвращаемый тип:**
```ts
type RegistrationStatus =
  | { canRegister: true }
  | { canRegister: false; reason: string };
```

---

### 2.2 trainersData (`src/lib/trainersData.ts`)

| Функция | Сигнатура | Описание |
|--------|-----------|----------|
| `getTrainerById` | `(id: number) => Trainer \| undefined` | Возвращает тренера по id. |

**Экспорты:** `personalTrainers`, `groupTrainers`, `getTrainerById`, типы `Trainer`, `TrainerReview`.

---

### 2.3 axios (`src/lib/axios.ts`)

| Экспорт | Описание |
|---------|----------|
| `api` | Инстанс axios с baseURL из `NEXT_PUBLIC_API_URL` (по умолчанию localhost:3000/api). |

---

## 3. API Routes (Backend)

### 3.1 POST `/api/push/subscribe`

**Назначение:** Сохранение push-подписки пользователя.

**Тело запроса:**
```json
{
  "subscription": {
    "endpoint": "string",
    "keys": { "p256dh": "string", "auth": "string" },
    "expirationTime": number | null
  },
  "userId": "string (optional)"
}
```

**Ответ:** `{ success: true }` или `{ error: string }` (400/500).

---

### 3.2 POST `/api/push/send`

**Назначение:** Отправка push-уведомления.

**Тело запроса:**
```json
{
  "title": "string (optional)",
  "body": "string (optional)",
  "url": "string (optional)",
  "userId": "string (optional)"
}
```

**Ответ:** `{ success: true, sent: number, failed: number }` или `{ error: string }`.

---

## 4. Компоненты и страницы

| Путь | Описание |
|------|----------|
| `/` | Главная (лендинг) |
| `/cabinet` | Страница входа в ЛК |
| `/cabinet/dashboard` | Главная дашборда |
| `/cabinet/dashboard/schedule` | Расписание тренировок |
| `/cabinet/dashboard/trainers` | Список тренеров |
| `/cabinet/dashboard/trainers/[id]` | Карточка тренера |
| `/cabinet/dashboard/subscription` | Абонементы |
| `/cabinet/dashboard/shop` | Магазин (полотенца, солярий и т.д.) |
| `/cabinet/dashboard/visits` | История посещений |
| `/cabinet/dashboard/qr` | QR-код для входа |
| `/cabinet/dashboard/profile` | Профиль и настройки |
| `/cabinet/dashboard/body-analysis` | Анализ состава тела |
| `/cabinet/dashboard/nutrition` | Дневник питания |
| `/cabinet/dashboard/trainer-recommendations` | Рекомендации тренера |
| `/cabinet/dashboard/promo/[slug]` | Промо-страницы |

---

## 5. Зависимости

- **Zustand** — state management
- **React Hook Form + Zod** — формы и валидация
- **Axios** — HTTP
- **Three.js / @react-three/fiber** — 3D модель тела
- **web-push** — push-уведомления
- **react-phone-number-input** — ввод телефона
