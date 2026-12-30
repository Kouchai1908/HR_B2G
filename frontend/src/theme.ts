import type { ClientSettings } from './settings'

function themeCss(s: ClientSettings): string {
  const p = s.primary_color
  return `
:root {
  --primary: ${p};
  --primary-hover: color-mix(in srgb, ${p} 85%, black);
  --primary-soft: color-mix(in srgb, ${p} 12%, white);
  --primary-soft-fg: color-mix(in srgb, ${p} 80%, black);
  --info: ${p};
}
aside[data-sidebar] {
  --sidebar: ${p};
}
`
}

export function applyTheme(doc: Document, s: ClientSettings) {
  let style = doc.getElementById('client-theme') as HTMLStyleElement | null
  if (!style) {
    style = doc.createElement('style')
    style.id = 'client-theme'
    doc.head.appendChild(style)
  }
  style.textContent = themeCss(s)
}