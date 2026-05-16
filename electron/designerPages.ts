import { join } from 'path'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, unlinkSync } from 'fs'

export interface DesignerPageFile {
  formatVersion: 1
  pageName: string
  pageTitle: string
  layout: string
  useTailwindCdn: boolean
  elements: unknown[]
  updatedAt: string
}

function designsDir(projectRoot: string): string {
  return join(projectRoot, '.laravelstudio', 'designs')
}

function pagePath(projectRoot: string, pageName: string): string {
  const safe = pageName.replace(/[^a-z0-9-_]/gi, '-').toLowerCase() || 'page'
  return join(designsDir(projectRoot), `${safe}.json`)
}

export function listDesignerPages(projectRoot: string): string[] {
  const dir = designsDir(projectRoot)
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => f.replace(/\.json$/, ''))
    .sort()
}

export function loadDesignerPage(projectRoot: string, pageName: string): DesignerPageFile | null {
  const path = pagePath(projectRoot, pageName)
  if (!existsSync(path)) return null
  try {
    const data = JSON.parse(readFileSync(path, 'utf-8')) as DesignerPageFile
    if (data.formatVersion !== 1) return null
    return data
  } catch {
    return null
  }
}

export function saveDesignerPage(projectRoot: string, data: DesignerPageFile): string {
  const dir = designsDir(projectRoot)
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  const path = pagePath(projectRoot, data.pageName)
  const payload: DesignerPageFile = {
    ...data,
    formatVersion: 1,
    updatedAt: new Date().toISOString()
  }
  writeFileSync(path, JSON.stringify(payload, null, 2), 'utf-8')
  return path
}

export function deleteDesignerPage(projectRoot: string, pageName: string): boolean {
  const path = pagePath(projectRoot, pageName)
  if (!existsSync(path)) return false
  unlinkSync(path)
  return true
}
