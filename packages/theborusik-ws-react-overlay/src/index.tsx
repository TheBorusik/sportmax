"use client"

import type React from "react"
import type { ReactNode } from "react"
import { WebSocketStatusOverlays, type WebSocketStatusOverlaysComponents } from "@theborusik/ws-react"

export type OverlayLabels = {
  connectingTitle?: string
  connectingDescription?: string
  authenticatingTitle?: string
  authenticatingDescription?: string
  connectionErrorTitle?: string
  connectionErrorDescription?: string
  retryButton?: string
}

export type DefaultOverlayProps = {
  labels?: OverlayLabels
  className?: string
  style?: React.CSSProperties
}

function defaultLabels(): Required<OverlayLabels> {
  return {
    connectingTitle: "Connecting",
    connectingDescription: "Please wait…",
    authenticatingTitle: "Authorizing",
    authenticatingDescription: "Restoring session…",
    connectionErrorTitle: "Connection error",
    connectionErrorDescription: "Unable to connect to server. Please try again.",
    retryButton: "Retry",
  }
}

export function DefaultConnectingOverlay({
  isConnecting,
  labels,
  className,
  style,
}: { isConnecting: boolean } & DefaultOverlayProps) {
  if (!isConnecting) return null
  const l = { ...defaultLabels(), ...(labels ?? {}) }
  return (
    <div
      className={className}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.55)",
        ...style,
      }}
    >
      <div style={{ maxWidth: 420, padding: 16, textAlign: "center", color: "white" }}>
        <div style={{ fontSize: 18, fontWeight: 600 }}>{l.connectingTitle}</div>
        <div style={{ marginTop: 6, fontSize: 13, opacity: 0.85 }}>{l.connectingDescription}</div>
      </div>
    </div>
  )
}

export function DefaultAuthenticatingOverlay({
  isAuthenticating,
  labels,
  className,
  style,
}: { isAuthenticating: boolean } & DefaultOverlayProps) {
  if (!isAuthenticating) return null
  const l = { ...defaultLabels(), ...(labels ?? {}) }
  return (
    <div
      className={className}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.70)",
        ...style,
      }}
    >
      <div style={{ maxWidth: 420, padding: 16, textAlign: "center", color: "white" }}>
        <div style={{ fontSize: 18, fontWeight: 600 }}>{l.authenticatingTitle}</div>
        <div style={{ marginTop: 6, fontSize: 13, opacity: 0.85 }}>{l.authenticatingDescription}</div>
      </div>
    </div>
  )
}

export function DefaultConnectionErrorOverlay({
  hasConnectionError,
  onRetry,
  labels,
  className,
  style,
}: { hasConnectionError: boolean; onRetry: () => void } & DefaultOverlayProps) {
  if (!hasConnectionError) return null
  const l = { ...defaultLabels(), ...(labels ?? {}) }
  return (
    <div
      className={className}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(0,0,0,0.75)",
        ...style,
      }}
    >
      <div style={{ maxWidth: 520, padding: 16, textAlign: "center", color: "white" }}>
        <div style={{ fontSize: 18, fontWeight: 700 }}>{l.connectionErrorTitle}</div>
        <div style={{ marginTop: 6, fontSize: 13, opacity: 0.9 }}>{l.connectionErrorDescription}</div>
        <button
          type="button"
          onClick={onRetry}
          style={{
            marginTop: 12,
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid rgba(255,255,255,0.25)",
            background: "rgba(255,255,255,0.12)",
            color: "white",
            cursor: "pointer",
          }}
        >
          {l.retryButton}
        </button>
      </div>
    </div>
  )
}

export type WebSocketOverlayPresetProps = {
  /**
   * Позволяет заменить части UI. Если не передать — используются default overlays из этого пакета.
   */
  components?: WebSocketStatusOverlaysComponents
  labels?: OverlayLabels
  /**
   * Доп. узлы, которые нужно показывать поверх оверлеев (например debug panel).
   */
  children?: ReactNode
}

/**
 * Готовый пресет оверлеев без внешних UI-зависимостей.
 * Логика отображения статусов — в `@theborusik/ws-react` (`WebSocketStatusOverlays`).
 */
export function WebSocketOverlays({ components, labels, children }: WebSocketOverlayPresetProps) {
  const merged: WebSocketStatusOverlaysComponents = {
    Connecting: (p) => <DefaultConnectingOverlay {...p} labels={labels} />,
    Authenticating: (p) => <DefaultAuthenticatingOverlay {...p} labels={labels} />,
    ConnectionError: (p) => <DefaultConnectionErrorOverlay {...p} labels={labels} />,
    ...(components ?? {}),
  }

  return (
    <>
      <WebSocketStatusOverlays components={merged} />
      {children}
    </>
  )
}

