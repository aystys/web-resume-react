import CryptoJS from 'crypto-js'

const SECRET_KEY = import.meta.env.VITE_APP_CRYPTO_KEY || 'your-secret-key-123'

export function encrypt(text: string): string {
  return CryptoJS.AES.encrypt(text, SECRET_KEY).toString()
}

export function decrypt(cipherText: string): string {
  const bytes = CryptoJS.AES.decrypt(cipherText, SECRET_KEY)
  return bytes.toString(CryptoJS.enc.Utf8)
}