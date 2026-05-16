import { useEffect } from 'react'
import { useAppStore } from '../store/appStore'
import { loadProject } from '../store/appStore'
import { openGlobalTab, openProjectTab } from '../store/tabsStore'
import { PROJECT_FILE_SUFFIX } from '../types/project'
import './ProjectsView.css'

export function ProjectsView() {
  const project = useAppStore((s) => s.project)
  const recentProjects = useAppStore((s) => s.recentProjects)
  const setRecentProjects = useAppStore((s) => s.setRecentProjects)

  useEffect(() => {
    window.laravelStudio?.project.getRecent().then(setRecentProjects)
  }, [setRecentProjects])

  const openFileDialog = async () => {
    const info = await window.laravelStudio?.project.openDialog()
    if (info) await loadProject({ projectFile: info.filePath, projectRoot: info.rootPath })
  }

  const openFolderDialog = async () => {
    const info = await window.laravelStudio?.project.openFolderDialog()
    if (info) await loadProject({ projectRoot: info.rootPath, projectFile: info.filePath })
  }

  const openRecent = async (filePath: string) => {
    await loadProject({ projectFile: filePath })
  }

  if (project) {
    return (
      <div className="projects-view">
        <h2>Текущий проект</h2>
        <div className="card project-card">
          <h3>{project.meta.name}</h3>
          <p className="project-path">{project.rootPath}</p>
          <p className="project-file-hint">
            Файл: <code>{project.meta.name}{PROJECT_FILE_SUFFIX}</code>
          </p>
          <div className="project-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openProjectTab('overview', project.meta.name)}
            >
              Перейти к проекту
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => window.laravelStudio?.shell.openPath(project.rootPath)}
            >
              Открыть в проводнике
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="projects-view">
      <header className="projects-header">
        <h2>Проекты</h2>
        <div className="projects-header-actions">
          <button type="button" className="btn btn-primary" onClick={openFolderDialog}>
            Открыть папку
          </button>
          <button type="button" className="btn btn-secondary" onClick={openFileDialog}>
            Файл {PROJECT_FILE_SUFFIX}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => openGlobalTab('wizard')}>
            Создать новый
          </button>
        </div>
      </header>

      <p className="projects-hint">
        Откройте <strong>папку</strong> Laravel (где лежит artisan) или файл <strong>{PROJECT_FILE_SUFFIX}</strong>.
        Файл проекта создаётся в корне при «Создать проект» в мастере, например: <code>my-app.laravelstudio</code>
      </p>

      {recentProjects.length > 0 ? (
        <section className="recent-list">
          <p className="section-title">Недавние проекты</p>
          <ul>
            {recentProjects.map((p) => (
              <li key={p.filePath}>
                <button type="button" className="recent-item" onClick={() => openRecent(p.filePath)}>
                  <strong>{p.meta.name}</strong>
                  <span>{p.rootPath}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <div className="card projects-empty">
          <p>Нет недавних проектов.</p>
          <button type="button" className="btn btn-primary" onClick={() => openGlobalTab('wizard')}>
            Создать первый проект
          </button>
        </div>
      )}
    </div>
  )
}
