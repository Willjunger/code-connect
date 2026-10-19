const tokenKey = 'code-connect-access-token'

export function getToken(): string | null {
  return localStorage.getItem(tokenKey) || sessionStorage.getItem(tokenKey)
}

export function saveToken(token: string, rememberMe: boolean): void {
  clearToken()
  const storage = rememberMe ? localStorage : sessionStorage
  storage.setItem(tokenKey, token)
}

export function clearToken(): void {
  localStorage.removeItem(tokenKey)
  sessionStorage.removeItem(tokenKey)
}
