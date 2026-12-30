export type ClientSettings = {
  org_name: string
  short_name: string
  logo: string | null
  primary_color: string
  secondary_color: string
  default_language: string
  languages: string[]
  features: Record<string, boolean>
}

export async function loadSettings(): Promise<ClientSettings> {
  const res = await fetch('/api/settings/')
  if (!res.ok) throw new Error(`Gagal memuat pengaturan: ${res.status}`)
  return res.json()
}