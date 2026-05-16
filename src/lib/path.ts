/** Кроссплатформенное join без Node (для renderer) */
export function join(...parts: string[]): string {
  const normalized = parts
    .filter(Boolean)
    .map((p) => p.replace(/\\/g, '/'))
    .join('/')
    .replace(/\/+/g, '/')
  if (/^[a-zA-Z]:/.test(parts[0] ?? '')) {
    return normalized.replace(/\//g, '\\')
  }
  return normalized
}

export function basename(path: string): string {
  const p = path.replace(/\\/g, '/')
  return p.split('/').pop() ?? path
}

export function dirname(path: string): string {
  const p = path.replace(/\\/g, '/')
  const parts = p.split('/')
  parts.pop()
  return parts.join('/') || (path.includes('\\') ? path.slice(0, 2) : '/')
}
