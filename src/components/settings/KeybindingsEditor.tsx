import { useCallback, useEffect } from 'react'
import {
  SHORTCUT_DEFINITIONS,
  type ShortcutId
} from '../../types/keybindings'
import { useSettingsStore } from '../../store/settingsStore'
import { eventToShortcut, formatShortcutDisplay } from '../../lib/keybindings'
import './KeybindingsEditor.css'

export function KeybindingsEditor() {
  const keybindings = useSettingsStore((s) => s.keybindings)
  const recordingId = useSettingsStore((s) => s.recordingId)
  const setRecording = useSettingsStore((s) => s.setRecording)
  const setKeybinding = useSettingsStore((s) => s.setKeybinding)
  const clearKeybinding = useSettingsStore((s) => s.clearKeybinding)
  const resetKeybinding = useSettingsStore((s) => s.resetKeybinding)
  const resetAllKeybindings = useSettingsStore((s) => s.resetAllKeybindings)

  const handleRecordKey = useCallback(
    (e: KeyboardEvent) => {
      if (!recordingId) return

      e.preventDefault()
      e.stopPropagation()

      if (e.key === 'Escape') {
        setRecording(null)
        return
      }

      if (e.key === 'Backspace' || e.key === 'Delete') {
        clearKeybinding(recordingId)
        return
      }

      const shortcut = eventToShortcut(e)
      if (!shortcut) return

      const result = setKeybinding(recordingId, shortcut)
      if (!result.ok && result.conflict) {
        const other = SHORTCUT_DEFINITIONS.find((d) => d.id === result.conflict)
        alert(
          `Сочетание «${formatShortcutDisplay(shortcut)}» уже назначено команде «${other?.label ?? result.conflict}».`
        )
      }
    },
    [recordingId, setRecording, setKeybinding, clearKeybinding]
  )

  useEffect(() => {
    if (!recordingId) return
    window.addEventListener('keydown', handleRecordKey, true)
    return () => window.removeEventListener('keydown', handleRecordKey, true)
  }, [recordingId, handleRecordKey])

  const categories = [...new Set(SHORTCUT_DEFINITIONS.map((d) => d.category))]

  return (
    <section className="card settings-section keybindings-section">
      <div className="keybindings-header">
        <p className="section-title">Горячие клавиши</p>
        <button type="button" className="btn btn-secondary btn-sm" onClick={resetAllKeybindings}>
          Сбросить все
        </button>
      </div>

      <p className="keybindings-hint">
        Нажмите «Изменить», затем новое сочетание клавиш. <kbd>Esc</kbd> — отмена,{' '}
        <kbd>Del</kbd> — убрать назначение.
      </p>

      {recordingId && (
        <p className="keybindings-recording" role="status">
          Запись для «{SHORTCUT_DEFINITIONS.find((d) => d.id === recordingId)?.label}»…
        </p>
      )}

      {categories.map((category) => (
        <div key={category} className="keybindings-group">
          <h3 className="keybindings-category">{category}</h3>
          <table className="keybindings-table">
            <thead>
              <tr>
                <th>Команда</th>
                <th>Сочетание</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {SHORTCUT_DEFINITIONS.filter((d) => d.category === category).map((def) => (
                <KeybindingRow
                  key={def.id}
                  label={def.label}
                  shortcut={keybindings[def.id]}
                  isRecording={recordingId === def.id}
                  onRecord={() => setRecording(def.id)}
                  onReset={() => resetKeybinding(def.id)}
                />
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  )
}

function KeybindingRow({
  label,
  shortcut,
  isRecording,
  onRecord,
  onReset
}: {
  label: string
  shortcut: string
  isRecording: boolean
  onRecord: () => void
  onReset: () => void
}) {
  const display = shortcut ? formatShortcutDisplay(shortcut) : '—'

  return (
    <tr className={isRecording ? 'recording' : ''}>
      <td>{label}</td>
      <td>
        <kbd className="keybinding-keys">{isRecording ? '…' : display}</kbd>
      </td>
      <td className="keybinding-actions">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRecord}>
          {isRecording ? 'Запись…' : 'Изменить'}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onReset} title="По умолчанию">
          ↺
        </button>
      </td>
    </tr>
  )
}
