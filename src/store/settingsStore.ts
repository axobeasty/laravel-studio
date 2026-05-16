import { create } from 'zustand'
import {
  type ShortcutId,
  type SettingsSection,
  SHORTCUT_DEFINITIONS,
  buildDefaultKeybindings
} from '../types/keybindings'
import { findShortcutConflict } from '../lib/keybindings'

interface SettingsState {
  keybindings: Record<ShortcutId, string>
  settingsSection: SettingsSection
  loaded: boolean
  recordingId: ShortcutId | null

  loadSettings: () => Promise<void>
  saveSettings: () => Promise<void>
  setSettingsSection: (section: SettingsSection) => void
  getShortcut: (id: ShortcutId) => string
  setKeybinding: (id: ShortcutId, shortcut: string) => { ok: boolean; conflict?: ShortcutId }
  clearKeybinding: (id: ShortcutId) => void
  resetKeybinding: (id: ShortcutId) => void
  resetAllKeybindings: () => void
  setRecording: (id: ShortcutId | null) => void
}

function mergeKeybindings(saved?: Record<string, string>): Record<ShortcutId, string> {
  const defaults = buildDefaultKeybindings()
  if (!saved) return defaults

  const merged = { ...defaults }
  for (const def of SHORTCUT_DEFINITIONS) {
    const value = saved[def.id]
    if (typeof value === 'string' && value.trim()) {
      merged[def.id] = value.trim()
    }
  }
  return merged
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  keybindings: buildDefaultKeybindings(),
  settingsSection: 'system',
  loaded: false,
  recordingId: null,

  loadSettings: async () => {
    const data = await window.laravelStudio?.settings.load()
    set({
      keybindings: mergeKeybindings(data?.keybindings),
      loaded: true
    })
  },

  saveSettings: async () => {
    const { keybindings } = get()
    await window.laravelStudio?.settings.save({ formatVersion: 1, keybindings })
  },

  setSettingsSection: (section) => set({ settingsSection: section }),

  getShortcut: (id) => get().keybindings[id] ?? '',

  setKeybinding: (id, shortcut) => {
    const trimmed = shortcut.trim()
    const { keybindings } = get()
    const conflict = findShortcutConflict(keybindings, id, trimmed)
    if (conflict) return { ok: false, conflict }

    const next = { ...keybindings, [id]: trimmed }
    set({ keybindings: next, recordingId: null })
    void get().saveSettings()
    return { ok: true }
  },

  clearKeybinding: (id) => {
    const next = { ...get().keybindings, [id]: '' }
    set({ keybindings: next, recordingId: null })
    void get().saveSettings()
  },

  resetKeybinding: (id) => {
    const def = SHORTCUT_DEFINITIONS.find((d) => d.id === id)
    if (!def) return
    const next = { ...get().keybindings, [id]: def.defaultKey }
    set({ keybindings: next, recordingId: null })
    void get().saveSettings()
  },

  resetAllKeybindings: () => {
    set({ keybindings: buildDefaultKeybindings(), recordingId: null })
    void get().saveSettings()
  },

  setRecording: (id) => set({ recordingId: id })
}))
