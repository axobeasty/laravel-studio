import { useAppStore } from '../store/appStore'
import { loadProject } from '../store/appStore'
import { ProjectOverview } from './project/ProjectOverview'
import { ProjectExplorerPanel } from './project/ProjectExplorerPanel'
import { ProjectSettingsPanel } from './project/ProjectSettingsPanel'
import { PageDesignerView } from './PageDesignerView'
import './ProjectWorkspaceView.css'

export function ProjectWorkspaceView() {
  const projectPanel = useAppStore((s) => s.projectPanel)
  const project = useAppStore((s) => s.project)
  const projectLoadError = useAppStore((s) => s.projectLoadError)
  const setActiveView = useAppStore((s) => s.setActiveView)

  if (!project) {
    return (
      <div className="project-panel project-empty-state">
        <h2>Проект не загружен</h2>
        {projectLoadError && <p className="project-error">{projectLoadError}</p>}
        <p>Откройте папку Laravel-проекта или файл <code>.laravelstudio</code></p>
        <div className="quick-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={async () => {
              const info = await window.laravelStudio?.project.openFolderDialog()
              if (info) await loadProject({ projectRoot: info.rootPath, projectFile: info.filePath })
            }}
          >
            Открыть папку проекта
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={async () => {
              const info = await window.laravelStudio?.project.openDialog()
              if (info) await loadProject({ projectFile: info.filePath })
            }}
          >
            Открыть файл .laravelstudio
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setActiveView('projects')}>
            К списку проектов
          </button>
        </div>
      </div>
    )
  }

  switch (projectPanel) {
    case 'explorer':
      return <ProjectExplorerPanel />
    case 'settings':
      return <ProjectSettingsPanel />
    case 'designer':
      return <PageDesignerView embedded />
    default:
      return <ProjectOverview />
  }
}
