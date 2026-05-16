import { app } from 'electron'
import { join } from 'path'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs'

export interface AppSettingsFile {
  formatVersion: 1
  keybindings?: Record<string, string>
}

const SETTINGS_VERSION = 1

function getSettingsPath(): string {
  return join(app.getPath('userData'), 'studio-settings.json')
}

export function loadAppSettings(): AppSettingsFile {
  const path = getSettingsPath()
  if (!existsSync(path)) {
    return { formatVersion: SETTINGS_VERSION }
  }
  try {
    const raw = JSON.parse(readFileSync(path, 'utf-8')) as AppSettingsFile
    if (raw.formatVersion !== SETTINGS_VERSION) {
      return { formatVersion: SETTINGS_VERSION, keybindings: raw.keybindings }
    }
    return raw
  } catch {
    return { formatVersion: SETTINGS_VERSION }
  }
}

export function saveAppSettings(settings: AppSettingsFile): void {
  const path = getSettingsPath()
  const dir = app.getPath('userData')
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  writeFileSync(
    path,
    JSON.stringify({ ...settings, formatVersion: SETTINGS_VERSION }, null, 2),
    'utf-8'
  )
}
