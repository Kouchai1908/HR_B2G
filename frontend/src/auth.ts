const ACCESS = 'access_token'
const REFRESH = 'refresh_token'

export async function login(username: string, password: string): Promise<void> {
  const res = await fetch('/api/auth/token/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) throw new Error('Username atau password salah')
  const data = await res.json()
  localStorage.setItem(ACCESS, data.access)
  localStorage.setItem(REFRESH, data.refresh)
}

export function logout() {
  localStorage.removeItem(ACCESS)
  localStorage.removeItem(REFRESH)
}

export function isLoggedIn(): boolean {
  return localStorage.getItem(ACCESS) !== null
}

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS)
}

export async function refreshAccessToken(): Promise<boolean> {
  const refresh = localStorage.getItem(REFRESH)
  if (!refresh) return false
  const res = await fetch('/api/auth/token/refresh/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  })
  if (!res.ok) return false
  const data = await res.json()
  localStorage.setItem(ACCESS, data.access)
  return true
}