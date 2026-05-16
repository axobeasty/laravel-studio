import { useEffect, useRef } from 'react'
import { useAppStore } from '../../store/appStore'
import './BottomPanel.css'

export function BottomPanel() {
  const panelVisible = useAppStore((s) => s.panelVisible)
  const panelContent = useAppStore((s) => s.panelContent)
  const outputLog = useAppStore((s) => s.outputLog)
  const setPanel = useAppStore((s) => s.setPanel)
  const clearOutput = useAppStore((s) => s.clearOutput)
  const logRef = useRef<HTMLPreElement>(null)

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [outputLog])

  if (!panelVisible) return null

  return (
    <section className="bottom-panel">
      <header className="bottom-panel-header">
        <button
          type="button"
          className={`panel-tab ${panelContent === 'output' ? 'active' : ''}`}
          onClick={() => setPanel(true, 'output')}
        >
          Вывод
        </button>
        <button
          type="button"
          className={`panel-tab ${panelContent === 'properties' ? 'active' : ''}`}
          onClick={() => setPanel(true, 'properties')}
        >
          Свойства
        </button>
        <span className="panel-spacer" />
        {panelContent === 'output' && (
          <button type="button" className="panel-action" onClick={clearOutput}>
            Очистить
          </button>
        )}
        <button type="button" className="panel-action" onClick={() => setPanel(false)}>
          ✕
        </button>
      </header>
      <div className="bottom-panel-body">
        {panelContent === 'output' && (
          <pre ref={logRef} className="log-output panel-log">
            {outputLog || 'Готов к работе.'}
          </pre>
        )}
        {panelContent === 'properties' && (
          <p className="panel-empty">Выберите элемент на холсте для редактирования свойств.</p>
        )}
      </div>
    </section>
  )
}
