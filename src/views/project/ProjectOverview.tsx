import { useAppStore } from '../../store/appStore'
import { openProjectTab } from '../../store/tabsStore'
import { PROJECT_FILE_SUFFIX } from '../../types/project'
import './ProjectPanels.css'

export function ProjectOverview() {
  const project = useAppStore((s) => s.project)!
  const meta = project.meta
  const projectName = meta.name

  return (
    <div className="project-panel">
      <header className="project-panel-header">
        <h2>{meta.name}</h2>
        <p className="project-panel-path">{project.rootPath}</p>
      </header>

      <div className="project-stats">
        <div className="stat-card card">
          <span className="stat-label">Laravel</span>
          <strong>{meta.laravelVersion ?? '—'}</strong>
        </div>
        <div className="stat-card card">
          <span className="stat-label">База данных</span>
          <strong>{meta.database ?? '—'}</strong>
        </div>
        <div className="stat-card card">
          <span className="stat-label">Файл проекта</span>
          <strong className="stat-small">{meta.name}{PROJECT_FILE_SUFFIX}</strong>
        </div>
      </div>

      <section className="card project-section">
        <p className="section-title">Быстрые действия</p>
        <div className="quick-actions">
          <button type="button" className="btn btn-primary" onClick={() => openProjectTab('designer', projectName)}>
            🎨 Конструктор страниц
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => openProjectTab('settings', projectName)}>
            ⚙ Настройки проекта
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => openProjectTab('explorer', projectName)}>
            🗂 Проводник
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => window.laravelStudio?.shell.openPath(project.rootPath)}
          >
            📂 Открыть в проводнике
          </button>
        </div>
      </section>

      {meta.modules && (
        <section className="card project-section">
          <p className="section-title">Установленные модули</p>
          <ul className="module-tags">
            {Object.entries(meta.modules)
              .filter(([, v]) => v)
              .map(([key]) => (
                <li key={key}>{key}</li>
              ))}
          </ul>
        </section>
      )}

      <section className="card project-section meta-dates">
        <p>
          <span>Создан:</span> {new Date(meta.createdAt).toLocaleString('ru-RU')}
        </p>
        <p>
          <span>Изменён:</span> {new Date(meta.updatedAt).toLocaleString('ru-RU')}
        </p>
      </section>
    </div>
  )
}
