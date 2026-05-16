import { useTabsStore } from '../../store/tabsStore'
import { useAppStore } from '../../store/appStore'
import { loadProject } from '../../store/appStore'
import { WelcomeView } from '../../views/WelcomeView'
import { LaravelWizardView } from '../../views/LaravelWizardView'
import { ProjectsView } from '../../views/ProjectsView'
import { SettingsView } from '../../views/SettingsView'
import { ProjectOverview } from '../../views/project/ProjectOverview'
import { ProjectExplorerPanel } from '../../views/project/ProjectExplorerPanel'
import { ProjectSettingsPanel } from '../../views/project/ProjectSettingsPanel'
import { PageDesignerView } from '../../views/PageDesignerView'
import { isProjectTabType } from '../../types/tabs'
import { openGlobalTab } from '../../store/tabsStore'

export function TabContent() {
  const activeTabId = useTabsStore((s) => s.activeTabId)
  const tabs = useTabsStore((s) => s.tabs)
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? null
  const project = useAppStore((s) => s.project)
  const projectLoadError = useAppStore((s) => s.projectLoadError)

  if (!activeTab) return null

  if (isProjectTabType(activeTab.type) && !project) {
    return (
      <div className="project-panel project-empty-state">
        <h2>Проект не загружен</h2>
        {projectLoadError && <p className="project-error">{projectLoadError}</p>}
        <p>Откройте папку Laravel или файл <code>.laravelstudio</code></p>
        <div className="quick-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={async () => {
              const info = await window.laravelStudio?.project.openFolderDialog()
              if (info) await loadProject({ projectRoot: info.rootPath, projectFile: info.filePath })
            }}
          >
            Открыть папку
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => openGlobalTab('projects')}>
            К проектам
          </button>
        </div>
      </div>
    )
  }

  switch (activeTab.type) {
    case 'wizard':
      return <LaravelWizardView />
    case 'projects':
      return <ProjectsView />
    case 'app-settings':
      return <SettingsView />
    case 'project-overview':
      return <ProjectOverview />
    case 'project-explorer':
      return <ProjectExplorerPanel />
    case 'project-settings':
      return <ProjectSettingsPanel />
    case 'project-designer':
      return <PageDesignerView embedded />
    default:
      return <WelcomeView />
  }
}
