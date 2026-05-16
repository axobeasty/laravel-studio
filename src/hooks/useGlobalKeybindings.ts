import { useEffect } from 'react'
import { useAppStore } from '../store/appStore'
import { useSettingsStore } from '../store/settingsStore'
import { SHORTCUT_DEFINITIONS } from '../types/keybindings'
import { matchKeyEvent } from '../lib/keybindings'
import { executeShortcut } from '../lib/shortcutActions'

export function useGlobalKeybindings(): void {
  const keybindings = useSettingsStore((s) => s.keybindings)
  const recordingId = useSettingsStore((s) => s.recordingId)
  const hasProject = useAppStore((s) => s.project !== null)
  const hasSelection = useAppStore((s) => s.selectedPath !== null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (recordingId) return

      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }

      for (const def of SHORTCUT_DEFINITIONS) {
        const shortcut = keybindings[def.id]
        if (!shortcut?.trim()) continue
        if (matchKeyEvent(e, shortcut)) {
          const handled = executeShortcut(def.id, { hasProject, hasSelection })
          if (handled) {
            e.preventDefault()
            e.stopPropagation()
          }
          return
        }
      }
    }

    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [keybindings, recordingId, hasProject, hasSelection])
}
