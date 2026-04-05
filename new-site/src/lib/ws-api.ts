"use client";

import { useMemo } from "react";
import { useWebSocket } from "@theborusik/ws-react";
import type { AuthWebSocket } from "@theborusik/ws";
import {
  ApiMethod,
  type EmptyRequest,
  type UserBodyAnalysisAddRequest,
  type UserBodyAnalysisAddResponse,
  type UserBodyAnalysisQueryRequest,
  type UserBodyAnalysisQueryResponse,
  type UserBookingAddRequest,
  type UserBookingAddResponse,
  type UserBookingCancelRequest,
  type UserBookingCancelResponse,
  type UserBookingQueryRequest,
  type UserBookingQueryResponse,
  type UserMealAddRequest,
  type UserMealAddResponse,
  type UserMealDeleteRequest,
  type UserMealDeleteResponse,
  type UserMealQueryRequest,
  type UserMealQueryResponse,
  type UserOrderCreateRequest,
  type UserOrderCreateResponse,
  type UserOrderGetRequest,
  type UserOrderGetResponse,
  type UserOrderQueryRequest,
  type UserOrderQueryResponse,
  type UserPersonalTrainingPackageGetResponse,
  type UserPersonalTrainingPackagePurchaseRequest,
  type UserPersonalTrainingPackagePurchaseResponse,
  type UserProfileGetResponse,
  type UserProfileUpdateRequest,
  type UserProfileUpdateResponse,
  type PromoGetAllRequest,
  type PromoGetAllResponse,
  type PromoQueryRequest,
  type PromoQueryResponse,
  type UserPushSubscriptionAddRequest,
  type UserPushSubscriptionAddResponse,
  type UserPushSubscriptionDeleteRequest,
  type UserPushSubscriptionDeleteResponse,
  type RoomGetAllRequest,
  type RoomGetAllResponse,
  type ScheduleSlotQueryRequest,
  type ScheduleSlotQueryResponse,
  type ShopItemGetAllRequest,
  type ShopItemGetAllResponse,
  type ShopItemQueryRequest,
  type ShopItemQueryResponse,
  type UserSubscriptionCurrentGetResponse,
  type SubscriptionPlanGetAllRequest,
  type SubscriptionPlanGetAllResponse,
  type SubscriptionPlanQueryRequest,
  type SubscriptionPlanQueryResponse,
  type TrainerGetAllRequest,
  type TrainerGetAllResponse,
  type TrainerQueryRequest,
  type TrainerQueryResponse,
  type TrainerGetRequest,
  type TrainerGetResponse,
  type TrainerReviewAddRequest,
  type TrainerReviewAddResponse,
  type TrainerReviewQueryRequest,
  type TrainerReviewQueryResponse,
  type UserVisitQueryRequest,
  type UserVisitQueryResponse,
  type UserVisitStatsGetRequest,
  type UserVisitStatsGetResponse,
  type WorkoutTypeGetAllRequest,
  type WorkoutTypeGetAllResponse,
} from "./ws-api-models";
import { reviveDatesInPayload } from "./ws-api-dates";

/**
 * Единая точка входа в WS API проекта.
 * Возвращает `null`, пока нет подключения/авторизации (как минимум для защиты от ранних запросов).
 */
export class SportmaxWsApi {
  constructor(private readonly ws: AuthWebSocket) { }

 // ---- AUTH  API ----

  async login(login: string, password: string): Promise<void> {
     await this.ws.login(login, password);
  }

  async logout(): Promise<void> {
     await this.ws.logout();
  }

  // ---- SportMax.Client (см. ApiMethod в ws-api-models) ----

  async userSubscriptionCurrentGet(): Promise<UserSubscriptionCurrentGetResponse> {
    return this.requestPayload<EmptyRequest, UserSubscriptionCurrentGetResponse>({}, ApiMethod.UserSubscriptionCurrentGet);
  }

  async subscriptionPlanGetAll(request: SubscriptionPlanGetAllRequest = {}): Promise<SubscriptionPlanGetAllResponse> {
    return this.requestPayload<SubscriptionPlanGetAllRequest, SubscriptionPlanGetAllResponse>(request, ApiMethod.SubscriptionPlanGetAll);
  }

  async subscriptionPlanQuery(request: SubscriptionPlanQueryRequest = {}): Promise<SubscriptionPlanQueryResponse> {
    return this.requestPayload<SubscriptionPlanQueryRequest, SubscriptionPlanQueryResponse>(request, ApiMethod.SubscriptionPlanQuery);
  }

  async userProfileGet(): Promise<UserProfileGetResponse> {
    return this.requestPayload<EmptyRequest, UserProfileGetResponse>({}, ApiMethod.UserProfileGet);
  }

  async userProfileUpdate(request: UserProfileUpdateRequest): Promise<UserProfileUpdateResponse> {
    return this.requestPayload<UserProfileUpdateRequest, UserProfileUpdateResponse>(request, ApiMethod.UserProfileUpdate);
  }

  async trainerGetAll(request: TrainerGetAllRequest = {}): Promise<TrainerGetAllResponse> {
    return this.requestPayload<TrainerGetAllRequest, TrainerGetAllResponse>(request, ApiMethod.TrainerGetAll);
  }

  async trainerQuery(request: TrainerQueryRequest = {}): Promise<TrainerQueryResponse> {
    return this.requestPayload<TrainerQueryRequest, TrainerQueryResponse>(request, ApiMethod.TrainerQuery);
  }

  async trainerGet(request: TrainerGetRequest): Promise<TrainerGetResponse> {
    return this.requestPayload<TrainerGetRequest, TrainerGetResponse>(request, ApiMethod.TrainerGet);
  }

  async trainerReviewQuery(request: TrainerReviewQueryRequest): Promise<TrainerReviewQueryResponse> {
    return this.requestPayload<TrainerReviewQueryRequest, TrainerReviewQueryResponse>(request, ApiMethod.TrainerReviewQuery);
  }

  async trainerReviewAdd(request: TrainerReviewAddRequest): Promise<TrainerReviewAddResponse> {
    return this.requestPayload<TrainerReviewAddRequest, TrainerReviewAddResponse>(request, ApiMethod.TrainerReviewAdd);
  }

  async userPersonalTrainingPackageGet(): Promise<UserPersonalTrainingPackageGetResponse> {
    return this.requestPayload<EmptyRequest, UserPersonalTrainingPackageGetResponse>({}, ApiMethod.UserPersonalTrainingPackageGet);
  }

  async userPersonalTrainingPackagePurchase(request: UserPersonalTrainingPackagePurchaseRequest): Promise<UserPersonalTrainingPackagePurchaseResponse> {
    return this.requestPayload<UserPersonalTrainingPackagePurchaseRequest, UserPersonalTrainingPackagePurchaseResponse>(request, ApiMethod.UserPersonalTrainingPackagePurchase);
  }

  async userVisitStatsGet(request: UserVisitStatsGetRequest = {}): Promise<UserVisitStatsGetResponse> {
    return this.requestPayload<UserVisitStatsGetRequest, UserVisitStatsGetResponse>(request, ApiMethod.UserVisitStatsGet);
  }

  async userVisitQuery(request: UserVisitQueryRequest = {}): Promise<UserVisitQueryResponse> {
    return this.requestPayload<UserVisitQueryRequest, UserVisitQueryResponse>(request, ApiMethod.UserVisitQuery);
  }

  async userMealQuery(request: UserMealQueryRequest = {}): Promise<UserMealQueryResponse> {
    return this.requestPayload<UserMealQueryRequest, UserMealQueryResponse>(request, ApiMethod.UserMealQuery);
  }

  async userMealAdd(request: UserMealAddRequest): Promise<UserMealAddResponse> {
    return this.requestPayload<UserMealAddRequest, UserMealAddResponse>(request, ApiMethod.UserMealAdd);
  }

  async userMealDelete(request: UserMealDeleteRequest): Promise<UserMealDeleteResponse> {
    return this.requestPayload<UserMealDeleteRequest, UserMealDeleteResponse>(request, ApiMethod.UserMealDelete);
  }

  async userBookingAdd(request: UserBookingAddRequest): Promise<UserBookingAddResponse> {
    return this.requestPayload<UserBookingAddRequest, UserBookingAddResponse>(request, ApiMethod.UserBookingAdd);
  }

  async userBookingCancel(request: UserBookingCancelRequest): Promise<UserBookingCancelResponse> {
    return this.requestPayload<UserBookingCancelRequest, UserBookingCancelResponse>(request, ApiMethod.UserBookingCancel);
  }

  async userBookingQuery(request: UserBookingQueryRequest = {}): Promise<UserBookingQueryResponse> {
    return this.requestPayload<UserBookingQueryRequest, UserBookingQueryResponse>(request, ApiMethod.UserBookingQuery);
  }

  async workoutTypeGetAll(request: WorkoutTypeGetAllRequest = {}): Promise<WorkoutTypeGetAllResponse> {
    return this.requestPayload<WorkoutTypeGetAllRequest, WorkoutTypeGetAllResponse>(request, ApiMethod.WorkoutTypeGetAll);
  }

  async roomGetAll(request: RoomGetAllRequest = {}): Promise<RoomGetAllResponse> {
    return this.requestPayload<RoomGetAllRequest, RoomGetAllResponse>(request, ApiMethod.RoomGetAll);
  }

  async scheduleSlotQuery(request: ScheduleSlotQueryRequest): Promise<ScheduleSlotQueryResponse> {
    return this.requestPayload<ScheduleSlotQueryRequest, ScheduleSlotQueryResponse>(request, ApiMethod.ScheduleSlotQuery);
  }

  async shopItemGetAll(request: ShopItemGetAllRequest = {}): Promise<ShopItemGetAllResponse> {
    return this.requestPayload<ShopItemGetAllRequest, ShopItemGetAllResponse>(request, ApiMethod.ShopItemGetAll);
  }

  async shopItemQuery(request: ShopItemQueryRequest = {}): Promise<ShopItemQueryResponse> {
    return this.requestPayload<ShopItemQueryRequest, ShopItemQueryResponse>(request, ApiMethod.ShopItemQuery);
  }

  async userOrderCreate(request: UserOrderCreateRequest): Promise<UserOrderCreateResponse> {
    return this.requestPayload<UserOrderCreateRequest, UserOrderCreateResponse>(request, ApiMethod.UserOrderCreate);
  }

  async userOrderQuery(request: UserOrderQueryRequest = {}): Promise<UserOrderQueryResponse> {
    return this.requestPayload<UserOrderQueryRequest, UserOrderQueryResponse>(request, ApiMethod.UserOrderQuery);
  }

  async userOrderGet(request: UserOrderGetRequest): Promise<UserOrderGetResponse> {
    return this.requestPayload<UserOrderGetRequest, UserOrderGetResponse>(request, ApiMethod.UserOrderGet);
  }

  async promoGetAll(request: PromoGetAllRequest = {}): Promise<PromoGetAllResponse> {
    return this.requestPayload<PromoGetAllRequest, PromoGetAllResponse>(request, ApiMethod.PromoGetAll);
  }

  async promoQuery(request: PromoQueryRequest = {}): Promise<PromoQueryResponse> {
    return this.requestPayload<PromoQueryRequest, PromoQueryResponse>(request, ApiMethod.PromoQuery);
  }

  async userBodyAnalysisQuery(request: UserBodyAnalysisQueryRequest = {}): Promise<UserBodyAnalysisQueryResponse> {
    return this.requestPayload<UserBodyAnalysisQueryRequest, UserBodyAnalysisQueryResponse>(request, ApiMethod.UserBodyAnalysisQuery);
  }

  async userBodyAnalysisAdd(request: UserBodyAnalysisAddRequest): Promise<UserBodyAnalysisAddResponse> {
    return this.requestPayload<UserBodyAnalysisAddRequest, UserBodyAnalysisAddResponse>(request, ApiMethod.UserBodyAnalysisAdd);
  }

  async userPushSubscriptionAdd(request: UserPushSubscriptionAddRequest): Promise<UserPushSubscriptionAddResponse> {
    return this.requestPayload<UserPushSubscriptionAddRequest, UserPushSubscriptionAddResponse>(request, ApiMethod.UserPushSubscriptionAdd);
  }

  async userPushSubscriptionDelete(request: UserPushSubscriptionDeleteRequest): Promise<UserPushSubscriptionDeleteResponse> {
    return this.requestPayload<UserPushSubscriptionDeleteRequest, UserPushSubscriptionDeleteResponse>(request, ApiMethod.UserPushSubscriptionDelete);
  }

  private async requestPayload<TRequest, TResponse>(
    payload: TRequest,
    type: string,
    ttl?: string,
    priority?: string,
    timeout?: number,
  ): Promise<TResponse> {
    const response = await this.ws.sendRequest(payload, type, {
      ttl: ttl ?? "00:00:45",
      priority: priority ?? "Normal",
      timeoutMs: timeout ?? 10_000,
    });
    return reviveDatesInPayload(response.Payload as TResponse);
  }
}

export function useApi(): SportmaxWsApi | null {
  const { ws, isConnected, isAuthenticated } = useWebSocket();
  const ready = Boolean(ws && isConnected && isAuthenticated);
  return useMemo(() => (ready && ws ? new SportmaxWsApi(ws as unknown as AuthWebSocket) : null), [ready, ws]);
}

/**
 * API для экранов логина: достаточно `OPEN`.
 * Нужен, чтобы иметь доступ к `login()` до `isAuthenticated=true`.
 */
export function useAuth(): SportmaxWsApi | null {
  const { ws, isConnected } = useWebSocket();
  const ready = Boolean(ws && isConnected);
  return useMemo(() => (ready && ws ? new SportmaxWsApi(ws as unknown as AuthWebSocket) : null), [ready, ws]);
}

