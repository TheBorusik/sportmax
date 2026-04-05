export type Long = number

/** Даты в моделях и запросах — объекты `Date`. Сериализация в WS: ISO-строки (`JSON.stringify`). Разбор ответов — `reviveDatesInPayload` в `ws-api.ts`. */

// ---- Domain models (DTO) ----

export type User = {
  Id: Long
  /** Идентификатор учётной записи на auth-сервере; в CRUD обязателен и уникален. В публичных ответах API может не отдаваться. */
  AuthId?: Long
  /** Как в CRUD `User` / DATABASE_AND_BACKEND §1.1 (имя для ЛК). */
  Name?: string
  Login?: string
  Email?: string
  Phone?: string
  Created?: Date
  CreatedAt?: Date
  Updated?: Date
  UpdatedAt?: Date
}

/** CRUD `Profile` / строка `profiles` — как в БД, без вложенного `User` в ответе процесса. */
export type Profile = {
  UserId: Long
  BirthDate?: Date
  Gender?: string
  Family?: string
  Car?: string
  Weight?: number
  Height?: number
  City?: string
  Address?: string
  CreatedAt?: Date
  UpdatedAt?: Date
}

export type SubscriptionPlan = {
  Id: Long
  Name: string
  Type: string
  Price: number
  DurationDays?: number
  IsActive?: boolean
}

/** CRUD `Subscription` — поля как в БД (без переименования на бэке). */
export type Subscription = {
  Id: Long
  UserId: Long
  PlanId: Long
  StartDate?: Date
  EndDate?: Date
  VisitsLeft?: number
  IsActive?: boolean
  AutoRenew?: boolean
  CreatedAt?: Date
  UpdatedAt?: Date
}

export type Trainer = {
  Id: Long
  Name: string
  Title?: string
  AvatarUrl?: string
  IsPersonal?: boolean
  Rating?: number
}

export type TrainerReview = {
  Id: Long
  TrainerId: Long
  UserId?: Long
  Rating: number
  Text?: string
  CreatedAt?: Date
}

/** CRUD `PersonalTrainingPackage` — без вычисляемых полей на бэке. */
export type PersonalTrainingPackage = {
  Id: Long
  UserId: Long
  TrainerId: Long
  PackageName: string
  TotalSessions: number
  SessionsLeft?: number
  PurchasedAt?: Date
  CreatedAt?: Date
  UpdatedAt?: Date
}

export type WorkoutType = {
  Id: Long
  Name: string
  Color?: string
  /** Минуты (CRUD); для расчёта длительности слота без `EndsAt`. */
  Duration?: number
}

export type Room = {
  Id: Long
  Name: string
  Capacity?: number
}

export type ScheduleSlot = {
  Id: Long
  WorkoutTypeId: Long
  TrainerId?: Long
  RoomId?: Long
  /** CRUD `ScheduleSlot`: время начала, день недели 0=Вс … 6=Сб (.NET). */
  StartTime?: string
  DayOfWeek?: number
  MaxSpots?: number
  /** Если бэкенд отдаёт интервал явно */
  StartsAt?: Date
  EndsAt?: Date
  Capacity?: number
  Booked?: number
}

export type Booking = {
  Id: Long
  UserId: Long
  SlotId: Long
  WorkoutDate: Date
  Status?: string
  Created?: Date
}

export type Visit = {
  Id: Long
  UserId: Long
  Date: Date
  Type?: string
}

export type ShopItem = {
  Id: Long
  Name: string
  Category?: string
  Price: number
  IsService?: boolean
  IsActive?: boolean
}

export type Order = {
  Id: Long
  UserId: Long
  Status?: string
  Total?: number
  /** Как в CRUD `Order` (без переименования на бэке). */
  CreatedAt?: Date
  PaidAt?: Date
  UpdatedAt?: Date
}

export type OrderItem = {
  Id: Long
  OrderId: Long
  ItemId: Long
  Quantity: number
  Price: number
}

export type Meal = {
  Id: Long
  UserId: Long
  Date: Date
  Type: string
  Time: string
  Name: string
  Calories?: number
}

export type BodyAnalysis = {
  Id: Long
  UserId: Long
  Date: Date
  Gender: string
  Weight: number
  Height: number
  BodyFat: number
  MuscleMass: number
  Water: number
  BoneMass: number
  VisceralFat: number
  Bmi: number
}

export type Promo = {
  Id: Long
  Slug: string
  Title: string
  Description?: string
  IsActive?: boolean
}

// ---- WS API methods (sendRequest) ----
// Имена процессов WFM: SportMax.Client.* — контракт веб‑кабинета.
// Шаблон: SportMax.Client.<Domain>.<SubDomain?>.<Qualifier?>.<Action>
// GetAll — только лимит, без полей-фильтров; фильтры — *.Query (см. wfm-process-naming-sportmax.mdc).
// Get — одна запись по ключу Id; GetList — набор по Ids; Query — списки с любыми фильтрами.

/** Ключи совпадают с суффиксом пути процесса после `SportMax.Client.`; префикс `User` — если в пути есть `User.*`. */
export enum ApiMethod {
  UserSubscriptionCurrentGet = "SportMax.Client.User.Subscription.Current.Get",
  SubscriptionPlanGetAll = "SportMax.Client.SubscriptionPlan.GetAll",
  SubscriptionPlanQuery = "SportMax.Client.SubscriptionPlan.Query",

  UserProfileGet = "SportMax.Client.User.Profile.Get",
  UserProfileUpdate = "SportMax.Client.User.Profile.Update",

  TrainerGetAll = "SportMax.Client.Trainer.GetAll",
  TrainerQuery = "SportMax.Client.Trainer.Query",
  TrainerGet = "SportMax.Client.Trainer.Get",

  TrainerReviewQuery = "SportMax.Client.Trainer.Review.Query",
  TrainerReviewAdd = "SportMax.Client.Trainer.Review.Add",

  UserPersonalTrainingPackageGet = "SportMax.Client.User.PersonalTrainingPackage.Get",
  UserPersonalTrainingPackagePurchase = "SportMax.Client.User.PersonalTrainingPackage.Purchase",

  UserVisitStatsGet = "SportMax.Client.User.Visit.Stats.Get",
  UserVisitQuery = "SportMax.Client.User.Visit.Query",

  UserMealQuery = "SportMax.Client.User.Meal.Query",
  UserMealAdd = "SportMax.Client.User.Meal.Add",
  UserMealDelete = "SportMax.Client.User.Meal.Delete",

  UserBookingAdd = "SportMax.Client.User.Booking.Add",
  UserBookingCancel = "SportMax.Client.User.Booking.Cancel",
  UserBookingQuery = "SportMax.Client.User.Booking.Query",

  WorkoutTypeGetAll = "SportMax.Client.WorkoutType.GetAll",
  RoomGetAll = "SportMax.Client.Room.GetAll",
  ScheduleSlotQuery = "SportMax.Client.ScheduleSlot.Query",

  ShopItemGetAll = "SportMax.Client.ShopItem.GetAll",
  ShopItemQuery = "SportMax.Client.ShopItem.Query",

  UserOrderCreate = "SportMax.Client.User.Order.Create",
  UserOrderQuery = "SportMax.Client.User.Order.Query",
  UserOrderGet = "SportMax.Client.User.Order.Get",

  PromoGetAll = "SportMax.Client.Promo.GetAll",
  PromoQuery = "SportMax.Client.Promo.Query",

  UserBodyAnalysisQuery = "SportMax.Client.User.BodyAnalysis.Query",
  UserBodyAnalysisAdd = "SportMax.Client.User.BodyAnalysis.Add",

  UserPushSubscriptionAdd = "SportMax.Client.User.PushSubscription.Add",
  UserPushSubscriptionDelete = "SportMax.Client.User.PushSubscription.Delete",
}

export type EmptyRequest = Record<string, never>

export type UserSubscriptionCurrentGetRequest = EmptyRequest
export type UserSubscriptionCurrentGetResponse = { Subscription: Subscription | null }

/** Каталог без фильтра по типу (только лимит). На WFM для ЛК только строки с `IsActive === true`. */
export type SubscriptionPlanGetAllRequest = { Limit?: number }
/** `Plans` всегда массив (может быть пустым). */
export type SubscriptionPlanGetAllResponse = { Plans: SubscriptionPlan[] }

/** Значение поля `SubscriptionPlan.Type` в БД — фильтр списком (`In`). */
export type SubscriptionPlanType = "daytime" | "full" | "punch"
export type SubscriptionPlanQueryRequest = { Types?: SubscriptionPlanType[]; Limit?: number }
/** На WFM для ЛК только активные планы; `Plans` всегда массив. */
export type SubscriptionPlanQueryResponse = { Plans: SubscriptionPlan[] }

export type UserProfileGetRequest = EmptyRequest
export type UserProfileGetResponse = { Profile: Profile; User: User }

/** Обновление: поля строки `Profile` в CRUD + при необходимости поля `User` (имя, контакты). */
export type UserProfileUpdateRequest = {
  Profile: Partial<Profile>
  User?: Partial<Pick<User, "Name" | "Phone" | "Email">>
}
export type UserProfileUpdateResponse = { Profile: Profile; User: User }

/** Все тренеры без фильтров (только лимит). Фильтр IsPersonal — `TrainerQuery`. */
export type TrainerGetAllRequest = { Limit?: number }
export type TrainerGetAllResponse = { Trainers: Trainer[] }

/** `IsPersonal`: только `true` / только `false`; поле не передать — оба варианта (без фильтра по флагу). */
export type TrainerQueryRequest = { IsPersonal?: boolean; Limit?: number }
export type TrainerQueryResponse = { Trainers: Trainer[] }

export type TrainerGetRequest = { Id: Long }
export type TrainerGetResponse = { Trainer: Trainer }

export type TrainerReviewQueryRequest = { TrainerId: Long; Limit?: number }
export type TrainerReviewQueryResponse = { Reviews: TrainerReview[] }

export type TrainerReviewAddRequest = { TrainerId: Long; Rating: number; Text: string }
export type TrainerReviewAddResponse = { Review: TrainerReview }

export type UserPersonalTrainingPackageGetRequest = EmptyRequest
export type UserPersonalTrainingPackageGetResponse = { Package: PersonalTrainingPackage | null }

export type UserPersonalTrainingPackagePurchaseRequest = { TrainerId: Long; PackageName: string; TotalSessions: number }
export type UserPersonalTrainingPackagePurchaseResponse = { Package: PersonalTrainingPackage }

export type UserVisitStatsGetRequest = { Month?: number; Year?: number }
export type UserVisitStatsGetResponse = { ThisMonth: number; Total: number }

export type UserVisitQueryRequest = { Month?: number; Year?: number; From?: Date; To?: Date; Limit?: number }
export type UserVisitQueryResponse = { Visits: Visit[] }

export type UserMealQueryRequest = { Date?: Date; From?: Date; To?: Date; Limit?: number }
export type UserMealQueryResponse = { Meals: Meal[] }

export type UserMealAddRequest = Omit<Meal, "Id" | "UserId">
export type UserMealAddResponse = { Meal: Meal }

export type UserMealDeleteRequest = { Id: Long }
export type UserMealDeleteResponse = { Ok: true }

export type UserBookingAddRequest = { SlotId: Long; WorkoutDate: Date }
export type UserBookingAddResponse = { Booking: Booking }

export type UserBookingCancelRequest = { Id: Long }
export type UserBookingCancelResponse = { Ok: true }

export type UserBookingQueryRequest = { From?: Date; To?: Date; Limit?: number }
export type UserBookingQueryResponse = { Bookings: Booking[] }

export type WorkoutTypeGetAllRequest = { Limit?: number }
export type WorkoutTypeGetAllResponse = { WorkoutTypes: WorkoutType[] }

export type RoomGetAllRequest = { Limit?: number }
export type RoomGetAllResponse = { Rooms: Room[] }

/** Слоты расписания (CRUD `ScheduleSlot`): фильтр по календарной дате и опционально лимит. */
export type ScheduleSlotQueryRequest = {
  Date: Date
  Limit?: number
}
export type ScheduleSlotQueryResponse = { Slots: ScheduleSlot[] }

export type ShopItemGetAllRequest = { Limit?: number }
export type ShopItemGetAllResponse = { Items: ShopItem[] }

export type ShopItemQueryRequest = {
  Categories?: string[]
  IsService?: boolean
  IsActive?: boolean
  Limit?: number
}
export type ShopItemQueryResponse = { Items: ShopItem[] }

/** Name — с витрины, для понятных ошибок «нет в наличии»; опционально, но желательно. */
export type UserOrderCreateRequest = {
  OrderItems: { ItemId: Long; Quantity: number; Name?: string }[]
}
export type UserOrderCreateResponse = { Order: Order; OrderItems: OrderItem[] }

export type UserOrderQueryRequest = { Statuses?: string[]; Limit?: number }
export type UserOrderQueryResponse = { Orders: Order[] }

export type UserOrderGetRequest = { Id: Long }
export type UserOrderGetResponse = { Order: Order | null; OrderItems: OrderItem[] }

export type PromoGetAllRequest = { Limit?: number }
export type PromoGetAllResponse = { Promos: Promo[] }

/**
 * Списки промо с фильтрами. По одному slug: передайте `Slug` и возьмите `Promos[0]` при необходимости.
 * `IsActive` не передать — без фильтра по признаку.
 */
export type PromoQueryRequest = { Slug?: string; IsActive?: boolean; Limit?: number }
export type PromoQueryResponse = { Promos: Promo[] }

export type UserBodyAnalysisQueryRequest = { From?: Date; To?: Date; Limit?: number }
export type UserBodyAnalysisQueryResponse = { Items: BodyAnalysis[] }

export type UserBodyAnalysisAddRequest = Omit<BodyAnalysis, "Id" | "UserId">
export type UserBodyAnalysisAddResponse = { Item: BodyAnalysis }

export type UserPushSubscriptionAddRequest = { Endpoint: string; P256dh: string; Auth: string; ExpirationTime?: Date }
export type UserPushSubscriptionAddResponse = { Ok: true }

export type UserPushSubscriptionDeleteRequest = { Endpoint: string }
export type UserPushSubscriptionDeleteResponse = { Ok: true }

