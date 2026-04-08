/**
 * Структурированные логи WebSocket в DevTools: группа на пару request/response,
 * заголовок — тип (синий) и CorrelationId (жёлтый); REQUEST — жёлтый; RESPONSE — palegreen;
 * при Type === "Error" в теле ответа — метка ERROR красным.
 *
 * Группа открывается только когда пришёл ответ: так нет вложенности при Promise.all
 * и любом порядке ответов (console.groupEnd всегда закрывает последнюю группу, не по id).
 *
 * Включается через public/sportmax.config.json → wsConsoleLogs (рантайм, без rebuild),
 * либо NEXT_PUBLIC_WS_CONSOLE_DEBUG=1, либо NODE_ENV=development, если в JSON ключ не задан.
 */

import { isWsConsoleDebugEnabled } from "@/lib/sportmax-runtime-config";

const STYLE_TYPE = "color:#4da6ff;font-weight:600";
const STYLE_SEP = "color:#9ca3af;font-weight:400";
const STYLE_ID = "color:#ffff00;font-weight:600";
const STYLE_REQUEST = "color:#EEE8AA;font-weight:600";
const STYLE_RESPONSE = "color:palegreen;font-weight:600";
const STYLE_ERROR = "color:#ff5252;font-weight:600";

function asRecord(v: unknown): Record<string, unknown> | null {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    return v as Record<string, unknown>;
  }
  return null;
}

function getCorrelationId(data: unknown): string {
  const d = asRecord(data);
  const id = d?.CorrelationId;
  return id != null && id !== "" ? String(id) : "";
}

/** Синяя часть заголовка: Payload.Type у Request, иначе msg.type. */
function getRequestTitleType(msg: { type: string; data: unknown }): string {
  const d = asRecord(msg.data);
  const payload = d?.Payload;
  const p = asRecord(payload);
  if (msg.type === "Request" && p?.Type != null) {
    return String(p.Type);
  }
  return msg.type;
}

function getResponseTitleType(msg: { type: string; data: unknown }): string {
  const d = asRecord(msg.data);
  const payload = d?.Payload;
  const p = asRecord(payload);
  if (p?.Type != null) return String(p.Type);
  return msg.type;
}

function parseDataForLog(msg: { data: unknown; raw?: string }): unknown {
  if (msg.data !== undefined && msg.data !== null) {
    return msg.data;
  }
  if (msg.raw) {
    try {
      return JSON.parse(msg.raw) as unknown;
    } catch {
      return msg.raw;
    }
  }
  return null;
}

/** Ошибка по конверту WS (поле Type на корне сообщения). */
function isErrorResponsePayload(payload: unknown): boolean {
  const d = asRecord(payload);
  return d?.Type === "Error";
}

function logResponseOrErrorLine(payload: unknown): void {
  if (isErrorResponsePayload(payload)) {
    console.log("%cERROR :", STYLE_ERROR, payload);
  } else {
    console.log("%cRESPONSE :", STYLE_RESPONSE, payload);
  }
}

type PendingRequest = {
  titleType: string;
  requestPayload: unknown;
};

/** Запросы, ждущие ответ (группу откроем только при RESPONSE — без вложенности). */
const pendingByCorrelationId = new Map<string, PendingRequest>();

function logPairGroup(
  titleType: string,
  correlationId: string,
  requestPayload: unknown,
  responsePayload: unknown,
): void {
  console.groupCollapsed(
    "%c%s%c : %c%s",
    STYLE_TYPE,
    titleType,
    STYLE_SEP,
    STYLE_ID,
    correlationId,
  );
  console.log("%cREQUEST :", STYLE_REQUEST, requestPayload);
  logResponseOrErrorLine(responsePayload);
  console.groupEnd();
}

export function logWebSocketDebugToConsole(msg: {
  direction: "request" | "response";
  type: string;
  data: unknown;
  raw?: string;
  success?: boolean;
}): void {
  if (typeof window === "undefined" || !isWsConsoleDebugEnabled()) {
    return;
  }

  const correlationId = getCorrelationId(msg.data);
  const payload = parseDataForLog(msg);

  if (msg.direction === "request") {
    const titleType = getRequestTitleType(msg);
    if (correlationId) {
      pendingByCorrelationId.set(correlationId, {
        titleType,
        requestPayload: payload,
      });
    } else {
      console.groupCollapsed("%c%s%c (без CorrelationId)", STYLE_TYPE, titleType, STYLE_SEP);
      console.log("%cREQUEST :", STYLE_REQUEST, payload);
      console.groupEnd();
    }
    return;
  }

  // response
  if (correlationId) {
    const pending = pendingByCorrelationId.get(correlationId);
    if (pending) {
      pendingByCorrelationId.delete(correlationId);
      logPairGroup(pending.titleType, correlationId, pending.requestPayload, payload);
      return;
    }
  }

  const titleType = getResponseTitleType(msg);
  if (correlationId) {
    console.groupCollapsed(
      "%c%s%c : %c%s %c(ответ без запроса в логе)",
      STYLE_TYPE,
      titleType,
      STYLE_SEP,
      STYLE_ID,
      correlationId,
      STYLE_SEP,
    );
  } else {
    console.groupCollapsed("%c%s%c (response, без CorrelationId)", STYLE_TYPE, titleType, STYLE_SEP);
  }
  logResponseOrErrorLine(payload);
  console.groupEnd();
}
