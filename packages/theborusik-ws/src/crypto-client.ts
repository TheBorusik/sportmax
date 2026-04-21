import type { Message, WsMessage } from "./types"
import { b64_hmac_sha1 } from "./hmacsha1"

export class CryptoClient {
  private encryptedAesKey!: CryptoKey
  private privateRSAKey: CryptoKey | undefined
  private publicRSAKey!: string
  private textEncoder = new TextEncoder()
  private textDecoder = new TextDecoder("utf-8")

  private checkCryptoAvailability() {
    if (typeof window === "undefined") {
      throw new Error("CryptoClient can only be used in browser environment")
    }
    if (!window.crypto?.subtle) {
      throw new Error("Web Crypto API is unavailable (requires HTTPS or localhost).")
    }
  }

  async init() {
    this.checkCryptoAvailability()
    const key = await this.generateRSAKey()
    this.publicRSAKey = this.b64EncodeUnicode(JSON.stringify(key))
  }

  getPublicKey(): string {
    return this.publicRSAKey
  }

  b64_hmac_sha1(value: string, secret: string) {
    return b64_hmac_sha1(value, secret)
  }

  async decryptMessage(wsMessage: WsMessage): Promise<Message<any>> {
    if (wsMessage.Encrypted) {
      const result = await this.decryptAES(wsMessage.Payload, wsMessage.Nonce)
      return JSON.parse(result)
    }
    return JSON.parse(this.b64DecodeUnicode(String(wsMessage.Payload)))
  }

  async createWsMessage(message: Message<any>, encrypt: boolean, key: string, keyCount: number): Promise<WsMessage<string>> {
    return encrypt ? await this.encryptMessage(message, key, keyCount) : await this.notEncryptedMessage(message, key, keyCount)
  }

  async getTokenAndKey(data: any): Promise<{ tokenId: string; key: string; publicKey: string }> {
    const encryptedKeyBuffer = await this.decryptRSA(this.base64ToArrayBuffer(data.EncryptedKey))
    this.encryptedAesKey = await this.importAES(this.textDecode(new Uint8Array(encryptedKeyBuffer)))
    const key = await this.decodeHOTPKey(data.HOTPKey)
    return { tokenId: data.TokenId, key, publicKey: this.publicRSAKey }
  }

  async decodeHOTPKey(value: string) {
    const hotPKeyBuffer = await this.decryptRSA(this.base64ToArrayBuffer(value))
    return this.textDecode(new Uint8Array(hotPKeyBuffer))
  }

  private async notEncryptedMessage(message: Message<any>, key: string, keyCount: number): Promise<WsMessage<string>> {
    if (key) {
      const messageKey = await this.getMessageKey(key, keyCount)
      const additional = { MessageCode: messageKey, KeCount: keyCount }
      return {
        AdditionalData: this.b64EncodeUnicode(JSON.stringify(additional)),
        Payload: this.b64EncodeUnicode(JSON.stringify(message)),
        Encrypted: false,
      }
    }
    return { Payload: this.b64EncodeUnicode(JSON.stringify(message)), Encrypted: false }
  }

  private async encryptMessage(message: Message<any>, key: string, keyCount: number): Promise<WsMessage<string>> {
    const messageKey = await this.getMessageKey(key, keyCount)
    const nonce = window.crypto.getRandomValues(new Uint8Array(12))
    const additional = { MessageCode: messageKey, KeCount: keyCount }
    const result = await this.encryptAES(JSON.stringify(message), nonce, JSON.stringify(additional))
    return {
      AdditionalData: this.b64EncodeUnicode(JSON.stringify(additional)),
      Payload: this.arrayBufferToBase64(result),
      Encrypted: true,
      Nonce: this.arrayBufferToBase64(nonce),
    }
  }

  private generateRSAKey(): Promise<JsonWebKey> {
    this.checkCryptoAvailability()
    return new Promise((resolve, reject) => {
      window.crypto.subtle
        .generateKey(
          {
            name: "RSA-OAEP",
            modulusLength: 2048,
            publicExponent: new Uint8Array([0x01, 0x00, 0x01]),
            hash: { name: "SHA-256" },
          },
          true,
          ["encrypt", "decrypt"],
        )
        .then((key) => {
          this.privateRSAKey = key.privateKey
          return window.crypto.subtle.exportKey("jwk", key.publicKey)
        })
        .then((keyData) => {
          resolve({
            alg: keyData.alg,
            e: keyData.e,
            ext: keyData.ext,
            kty: keyData.kty,
            n: keyData.n,
          })
        })
        .catch(reject)
    })
  }

  private decryptRSA(data: BufferSource): PromiseLike<ArrayBuffer> {
    return window.crypto.subtle.decrypt({ name: "RSA-OAEP" }, this.privateRSAKey as CryptoKey, data)
  }

  private importAES(encryptedKey: string): Promise<CryptoKey> {
    return window.crypto.subtle.importKey(
      "jwk",
      { kty: "oct", k: encryptedKey, alg: "A256GCM", ext: true } as any,
      { name: "AES-GCM" } as any,
      false,
      ["encrypt", "decrypt"],
    )
  }

  private encryptAES(data: string, nonce: Uint8Array, additional: string): Promise<ArrayBuffer> {
    const iv: ArrayBuffer = nonce.buffer as ArrayBuffer
    const additionalData: ArrayBuffer = this.textEncode(additional).buffer as ArrayBuffer
    const plaintext: ArrayBuffer = this.textEncode(data).buffer as ArrayBuffer
    return window.crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv,
        additionalData,
        tagLength: 128,
      },
      this.encryptedAesKey,
      plaintext,
    )
  }

  private async decryptAES(data: any, nonce: any): Promise<string> {
    const result = await window.crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: this.base64ToArrayBuffer(nonce),
        tagLength: 128,
      },
      this.encryptedAesKey,
      this.base64ToArrayBuffer(data),
    )
    return this.textDecode(new Uint8Array(result))
  }

  private async getMessageKey(b64u: string, keyCount: number): Promise<string> {
    const counter = this.intToBytes(keyCount)
    const data = new Uint8Array(counter)
    const key = await window.crypto.subtle.importKey(
      "jwk",
      { kty: "oct", k: b64u, alg: "HS1", ext: true } as any,
      { name: "HMAC", hash: { name: "SHA-1" } },
      false,
      ["sign", "verify"],
    )
    const signature = await window.crypto.subtle.sign({ name: "HMAC" } as any, key, data)
    const h = new Uint8Array(signature)
    const offset = h[19] & 0xf

    const a = (h[offset] & 0x7f) * 16777216
    const b = (h[offset + 1] & 0xff) * 65536
    const c = (h[offset + 2] & 0xff) * 256
    const d = h[offset + 3] & 0xff
    const v = (a | b | c | d).toString()
    return v.substr(v.length - 6, 6)
  }

  private b64EncodeUnicode(str: string | number | boolean) {
    return btoa(
      encodeURIComponent(String(str)).replace(/%([0-9A-F]{2})/g, function toSolidBytes(_: string, p1: any) {
        return String.fromCharCode(Number("0x" + p1))
      }),
    )
  }

  private b64DecodeUnicode(str: string) {
    return decodeURIComponent(
      atob(str)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    )
  }

  private arrayBufferToBase64(buffer: Iterable<number> | ArrayBuffer): string {
    let binary = ""
    const bytes = new Uint8Array(buffer as any)
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i])
    return window.btoa(binary)
  }

  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binaryString = window.atob(base64)
    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i)
    return bytes.buffer
  }

  private textEncode(data: string): Uint8Array {
    return this.textEncoder.encode(data)
  }

  private textDecode(uint8Array: Uint8Array): string {
    return this.textDecoder.decode(uint8Array)
  }

  private intToBytes(num: number) {
    const bytes = []
    let i = 7
    while (i >= 0) {
      bytes[i] = num & 255
      num = num >> 8
      --i
    }
    return bytes
  }
}

