import { apiFetch } from './api'

export type Role = 'employee' | 'chief_service' | 'chief_department' | 'director' | 'hr_admin'

export type Me = {
  id: number
  username: string
  full_name: string
  role: Role
  role_label: string
  employee: null | {
    employee_no: string
    unit: string
    position: string | null
    office: string | null
  }
}

export async function loadMe(): Promise<Me> {
  const res = await apiFetch('/api/me/')
  if (!res.ok) throw new Error(`Gagal memuat data user: ${res.status}`)
  return res.json()
}