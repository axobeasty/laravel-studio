import { join, basename, dirname } from 'path'
import { existsSync, readFileSync, writeFileSync, readdirSync } from 'fs'
import type { Dirent } from 'fs'

export const PROJECT_FILE_SUFFIX = '.laravelstudio'

export interface ProjectModules {
  auth?: boolean
  api?: boolean
  breeze?: boolean
  jetstream?: boolean
  redis?: boolean
  queue?: boolean
  mail?: boolean
  testing?: boolean
}

export interface StudioProjectFile {
  formatVersion: 1
  name: string
  laravelVersion?: string
  database?: string
  modules?: ProjectModules
  appUrl?: string
  appName?: string
  createdAt: string
  updatedAt: string
}

export interface FileTreeNode {
  name: string
  path: string
  type: 'file' | 'directory'
  children?: FileTreeNode[]
}

const IGNORED_DIRS = new Set([
  'node_modules',
  'vendor',
  '.git',
  'storage',
  'bootstrap/cache'
])

export function getProjectFilePath(projectRoot: string, projectName: string): string {
  return join(projectRoot, `${projectName}${PROJECT_FILE_SUFFIX}`)
}

export function findProjectFile(projectRoot: string): string | null {
  if (!existsSync(projectRoot)) return null
  const entries = readdirSync(projectRoot, { withFileTypes: true })
  const file = entries.find(
    (e) => e.isFile() && e.name.toLowerCase().endsWith(PROJECT_FILE_SUFFIX)
  )
  return file ? join(projectRoot, file.name) : null
}

export function readProjectFile(filePath: string): { rootPath: string; meta: StudioProjectFile; filePath: string } | null {
  try {
    const raw = readFileSync(filePath, 'utf-8')
    const meta = JSON.parse(raw) as StudioProjectFile
    if (meta.formatVersion !== 1) return null
    const rootPath = dirname(filePath)
    return { rootPath, meta, filePath }
  } catch {
    return null
  }
}

export function writeProjectFile(filePath: string, meta: StudioProjectFile): void {
  meta.updatedAt = new Date().toISOString()
  writeFileSync(filePath, JSON.stringify(meta, null, 2), 'utf-8')
}

export function createProjectFile(
  projectRoot: string,
  data: {
    name: string
    laravelVersion?: string
    database?: string
    modules?: ProjectModules
  }
): string {
  if (!existsSync(projectRoot)) {
    throw new Error(`Папка проекта не найдена: ${projectRoot}`)
  }
  const now = new Date().toISOString()
  const filePath = getProjectFilePath(projectRoot, data.name)
  const meta: StudioProjectFile = {
    formatVersion: 1,
    name: data.name,
    laravelVersion: data.laravelVersion,
    database: data.database,
    modules: data.modules,
    appName: data.name,
    createdAt: now,
    updatedAt: now
  }
  writeProjectFile(filePath, meta)
  if (!existsSync(filePath)) {
    throw new Error(`Файл не был записан: ${filePath}`)
  }
  return filePath
}

export function readDirectoryTree(dirPath: string, depth = 0, maxDepth = 5): FileTreeNode[] {
  if (depth > maxDepth || !existsSync(dirPath)) return []

  let entries: Dirent[]
  try {
    entries = readdirSync(dirPath, { withFileTypes: true })
  } catch {
    return []
  }

  const nodes: FileTreeNode[] = []

  const sorted = entries.sort((a, b) => {
    if (a.isDirectory() && !b.isDirectory()) return -1
    if (!a.isDirectory() && b.isDirectory()) return 1
    return a.name.localeCompare(b.name)
  })

  for (const entry of sorted) {
    if (entry.name.startsWith('.') && entry.name !== '.env' && entry.name !== '.env.example') continue
    if (entry.isDirectory() && IGNORED_DIRS.has(entry.name)) {
      nodes.push({
        name: entry.name,
        path: join(dirPath, entry.name),
        type: 'directory',
        children: []
      })
      continue
    }

    const fullPath = join(dirPath, entry.name)
    if (entry.isDirectory()) {
      nodes.push({
        name: entry.name,
        path: fullPath,
        type: 'directory',
        children: readDirectoryTree(fullPath, depth + 1, maxDepth)
      })
    } else {
      nodes.push({ name: entry.name, path: fullPath, type: 'file' })
    }
  }

  return nodes
}

export function parseEnvFile(content: string): Record<string, string> {
  const result: Record<string, string> = {}
  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    let value = trimmed.slice(eq + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    result[key] = value
  }
  return result
}

export function stringifyEnv(vars: Record<string, string>, originalContent?: string): string {
  const lines: string[] = []
  const handled = new Set<string>()

  if (originalContent) {
    for (const line of originalContent.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) {
        lines.push(line)
        continue
      }
      const eq = trimmed.indexOf('=')
      if (eq === -1) {
        lines.push(line)
        continue
      }
      const key = trimmed.slice(0, eq).trim()
      if (key in vars) {
        lines.push(`${key}=${vars[key]}`)
        handled.add(key)
      } else {
        lines.push(line)
      }
    }
  }

  for (const [key, value] of Object.entries(vars)) {
    if (!handled.has(key)) lines.push(`${key}=${value}`)
  }

  return lines.join('\n')
}

export function readEnv(projectRoot: string): { content: string; vars: Record<string, string> } | null {
  const envPath = join(projectRoot, '.env')
  if (!existsSync(envPath)) return null
  const content = readFileSync(envPath, 'utf-8')
  return { content, vars: parseEnvFile(content) }
}

export function writeEnv(projectRoot: string, vars: Record<string, string>): void {
  const envPath = join(projectRoot, '.env')
  const existing = existsSync(envPath) ? readFileSync(envPath, 'utf-8') : undefined
  writeFileSync(envPath, stringifyEnv(vars, existing), 'utf-8')
}

export function resolveProjectFromArg(arg: string): string | null {
  if (!arg.toLowerCase().endsWith(PROJECT_FILE_SUFFIX)) return null
  if (!existsSync(arg)) return null
  return arg
}

export function openProjectByRoot(projectRoot: string): { rootPath: string; meta: StudioProjectFile; filePath: string } | null {
  const filePath = findProjectFile(projectRoot)
  if (filePath) return readProjectFile(filePath)
  const name = basename(projectRoot)
  if (existsSync(join(projectRoot, 'artisan'))) {
    const created = createProjectFile(projectRoot, { name })
    return readProjectFile(created)
  }
  return null
}
