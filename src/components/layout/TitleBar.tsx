import { useAppStore } from '../../store/appStore'
import './TitleBar.css'

export function TitleBar() {
  const project = useAppStore((s) => s.project)
  const win = window.laravelStudio?.window

  return (
    <header className="titlebar">
      <div className="titlebar-drag">
        <span className="titlebar-app">LaravelStudio</span>
        {project && (
          <>
            <span className="titlebar-sep">—</span>
            <span className="titlebar-project">{project.meta.name}</span>
          </>
        )}
      </div>
      <div className="titlebar-controls">
        <button type="button" className="titlebar-btn" onClick={() => win?.minimize()} title="Свернуть">
          ─
        </button>
        <button type="button" className="titlebar-btn" onClick={() => win?.maximize()} title="Развернуть">
          □
        </button>
        <button type="button" className="titlebar-btn close" onClick={() => win?.close()} title="Закрыть">
          ✕
        </button>
      </div>
    </header>
  )
}
