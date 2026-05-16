import { join, dirname, basename, relative, normalize } from 'path'
import {
  existsSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  rmSync,
  renameSync,
  statSync
} from 'fs'
import { applyTemplate, getTemplateById } from './laravelTemplates'

const PROTECTED_SEGMENTS = new Set([
  'vendor',
  'node_modules',
  '.git',
  'bootstrap/cache'
])

export interface FsResult {
  success: boolean
  path?: string
  error?: string
}

function isProtectedPath(targetPath: string, projectRoot: string): boolean {
  const rel = relative(projectRoot, targetPath).replace(/\\/g, '/')
  const parts = rel.split('/').filter(Boolean)
  return parts.some((p) => PROTECTED_SEGMENTS.has(p))
}

function ensureParentDir(filePath: string): void {
  const dir = dirname(filePath)
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
}

export function createFile(filePath: string, content = '', projectRoot: string): FsResult {
  if (isProtectedPath(dirname(filePath), projectRoot)) {
    return { success: false, error: 'Нельзя создавать файлы в защищённой папке' }
  }
  if (existsSync(filePath)) {
    return { success: false, error: 'Файл уже существует' }
  }
  try {
    ensureParentDir(filePath)
    writeFileSync(filePath, content, 'utf-8')
    return { success: true, path: filePath }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export function createDirectory(dirPath: string, projectRoot: string): FsResult {
  if (isProtectedPath(dirPath, projectRoot)) {
    return { success: false, error: 'Нельзя создавать папку в защищённой директории' }
  }
  if (existsSync(dirPath)) {
    return { success: false, error: 'Папка уже существует' }
  }
  try {
    mkdirSync(dirPath, { recursive: true })
    return { success: true, path: dirPath }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export function deletePath(targetPath: string, projectRoot: string): FsResult {
  if (!existsSync(targetPath)) {
    return { success: false, error: 'Путь не найден' }
  }
  if (isProtectedPath(targetPath, projectRoot)) {
    return { success: false, error: 'Эту папку нельзя удалить' }
  }
  const rel = relative(projectRoot, targetPath)
  if (rel === '' || rel === '.') {
    return { success: false, error: 'Нельзя удалить корень проекта' }
  }
  try {
    const stat = statSync(targetPath)
    rmSync(targetPath, { recursive: stat.isDirectory(), force: true })
    return { success: true, path: targetPath }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export function renamePath(oldPath: string, newPath: string, projectRoot: string): FsResult {
  if (!existsSync(oldPath)) {
    return { success: false, error: 'Исходный путь не найден' }
  }
  if (existsSync(newPath)) {
    return { success: false, error: 'Целевой путь уже существует' }
  }
  if (isProtectedPath(oldPath, projectRoot) || isProtectedPath(newPath, projectRoot)) {
    return { success: false, error: 'Операция запрещена для системных папок' }
  }
  try {
    ensureParentDir(newPath)
    renameSync(oldPath, newPath)
    return { success: true, path: newPath }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export function readTextFile(filePath: string): { success: boolean; content?: string; error?: string } {
  if (!existsSync(filePath)) {
    return { success: false, error: 'Файл не найден' }
  }
  try {
    const stat = statSync(filePath)
    if (!stat.isFile()) return { success: false, error: 'Это не файл' }
    return { success: true, content: readFileSync(filePath, 'utf-8') }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export function writeTextFile(filePath: string, content: string, projectRoot: string): FsResult {
  if (isProtectedPath(filePath, projectRoot)) {
    return { success: false, error: 'Нельзя изменять файлы в защищённой папке' }
  }
  try {
    ensureParentDir(filePath)
    writeFileSync(filePath, content, 'utf-8')
    return { success: true, path: filePath }
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) }
  }
}

export function createFromTemplate(payload: {
  projectRoot: string
  templateId: string
  className: string
  targetDir?: string
}): FsResult {
  const template = getTemplateById(payload.templateId)
  if (!template) {
    return { success: false, error: 'Шаблон не найден' }
  }
  if (!payload.className.trim()) {
    return { success: false, error: 'Укажите имя класса' }
  }

  const { filePath, content } = applyTemplate(
    template,
    payload.className.trim(),
    payload.projectRoot,
    payload.targetDir
  )

  return createFile(filePath, content, payload.projectRoot)
}

export function resolveTargetDir(selectedPath: string, projectRoot: string): string {
  if (!existsSync(selectedPath)) return projectRoot
  const stat = statSync(selectedPath)
  if (stat.isDirectory()) return selectedPath
  return dirname(selectedPath)
}
