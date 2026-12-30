import { getAccessToken, logout, refreshAccessToken } from './auth'

export class SessionExpiredError extends Error {}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const send = () => {
    const headers = new Headers(init.headers)
    headers.set('Authorization', `Bearer ${getAccessToken()}`)
    return fetch(path, { ...init, headers })
  }

  let res = await send()
  if (res.status === 401 && (await refreshAccessToken())) {
    res = await send()
  }
  if (res.status === 401) {
    logout()
    throw new SessionExpiredError('Sesi habis, silakan login lagi')
  }
  return res
}