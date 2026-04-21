export interface KeyValueStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

function getDefaultStorage(): KeyValueStorage | null {
  if (typeof window === "undefined") return null
  return window.localStorage
}

export interface SessionStorageKeys {
  DEVICE_ID: string
  KEY: string
  KEY_COUNT: string
  TOKEN_ID: string
  SESSION_EXPIRE_TIME: string
  SESSION_EXPIRES_AT: string
}

export interface SessionStore {
  keys: SessionStorageKeys
  getDeviceId(): string
  getKey(): string | null
  getKeyCount(): number
  incrementKeyCount(): number
  initSession(params: { key: string; tokenId: string; sessionExpireTime?: string; sessionExpiresAt?: string }): void
  clearSession(): void
  getSessionInfo(): {
    deviceId: string
    key: string | null
    keyCount: number
    tokenId: string | null
    sessionExpireTime: string | null
    sessionExpiresAt: string | null
  }
}

export function createBrowserSessionStore(options?: {
  storage?: KeyValueStorage
  prefix?: string
}): SessionStore {
  const storage = options?.storage ?? getDefaultStorage()
  const prefix = options?.prefix ?? "default_ws"

  const keys: SessionStorageKeys = {
    DEVICE_ID: `${prefix}_device_id`,
    KEY: `${prefix}_key`,
    KEY_COUNT: `${prefix}_key_count`,
    TOKEN_ID: `${prefix}_token_id`,
    SESSION_EXPIRE_TIME: `${prefix}_session_expire_time`,
    SESSION_EXPIRES_AT: `${prefix}_session_expires_at`,
  }

  function generateDeviceId(): string {
    const timestamp = Date.now().toString(36)
    const randomPart = Math.random().toString(36).substring(2, 15)
    return `${timestamp}-${randomPart}`
  }

  function safeGetItem(k: string) {
    if (!storage) return null
    try {
      return storage.getItem(k)
    } catch {
      return null
    }
  }

  function safeSetItem(k: string, v: string) {
    if (!storage) return
    try {
      storage.setItem(k, v)
    } catch {
      // ignore
    }
  }

  function safeRemoveItem(k: string) {
    if (!storage) return
    try {
      storage.removeItem(k)
    } catch {
      // ignore
    }
  }

  function getDeviceId(): string {
    const existing = safeGetItem(keys.DEVICE_ID)
    if (existing) return existing
    const deviceId = generateDeviceId()
    safeSetItem(keys.DEVICE_ID, deviceId)
    return deviceId
  }

  function getKey(): string | null {
    return safeGetItem(keys.KEY)
  }

  function getTokenId(): string | null {
    return safeGetItem(keys.TOKEN_ID)
  }

  function getKeyCount(): number {
    const count = safeGetItem(keys.KEY_COUNT)
    return count ? Number.parseInt(count, 10) : 0
  }

  function incrementKeyCount(): number {
    const next = getKeyCount() + 1
    safeSetItem(keys.KEY_COUNT, String(next))
    return next
  }

  function initSession(params: {
    key: string
    tokenId: string
    sessionExpireTime?: string
    sessionExpiresAt?: string
  }) {
    safeSetItem(keys.KEY, params.key)
    safeSetItem(keys.TOKEN_ID, params.tokenId)
    if (params.sessionExpireTime) safeSetItem(keys.SESSION_EXPIRE_TIME, params.sessionExpireTime)
    if (params.sessionExpiresAt) safeSetItem(keys.SESSION_EXPIRES_AT, params.sessionExpiresAt)
  }

  function clearSession() {
    safeRemoveItem(keys.KEY)
    safeRemoveItem(keys.TOKEN_ID)
    safeSetItem(keys.KEY_COUNT, "0")
    safeRemoveItem(keys.SESSION_EXPIRE_TIME)
    safeRemoveItem(keys.SESSION_EXPIRES_AT)
  }

  function getSessionInfo() {
    return {
      deviceId: getDeviceId(),
      key: getKey(),
      keyCount: getKeyCount(),
      tokenId: getTokenId(),
      sessionExpireTime: safeGetItem(keys.SESSION_EXPIRE_TIME),
      sessionExpiresAt: safeGetItem(keys.SESSION_EXPIRES_AT),
    }
  }

  return {
    keys,
    getDeviceId,
    getKey,
    getKeyCount,
    incrementKeyCount,
    initSession,
    clearSession,
    getSessionInfo,
  }
}

