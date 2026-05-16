import { useAppStore } from '../../store/appStore'
import { useTabsStore, openGlobalTab, openProjectTab } from '../../store/tabsStore'
import type { TabType } from '../../types/tabs'
import './ActivityBar.css'

const globalItems: { type: TabType; icon: string; label: string }[] = [
  { type: 'welcome', icon: '⌂', label: 'Главная' },
  { type: 'wizard', icon: '⚡', label: 'Мастер Laravel' },
  { type: 'projects', icon: '📁', label: 'Проекты' },
  { type: 'app-settings', icon: '⚙', label: 'Настройки' }
]

const projectItems: { type: TabType; icon: string; label: string }[] = [
  { type: 'project-overview', icon: '📋', label: 'Обзор' },
  { type: 'project-explorer', icon: '🗂', label: 'Проводник' },
  { type: 'project-settings', icon: '⚙', label: 'Настройки' },
  { type: 'project-designer', icon: '🎨', label: 'Конструктор' }
]

export function ActivityBar() {
  const project = useAppStore((s) => s.project)
  const closeProject = useAppStore((s) => s.closeProject)
  const activeTabId = useTabsStore((s) => s.activeTabId)
  const tabs = useTabsStore((s) => s.tabs)
  const openTab = useTabsStore((s) => s.openTab)
  const isTabOpen = useTabsStore((s) => s.isTabOpen)
  const activeTab = tabs.find((t) => t.id === activeTabId)

  const openProject = (type: TabType) => {
    if (!project) {
      openGlobalTab('projects')
      return
    }
    openProjectTab(
      type === 'project-overview'
        ? 'overview'
        : type === 'project-explorer'
          ? 'explorer'
          : type === 'project-settings'
            ? 'settings'
            : 'designer',
      project.meta.name
    )
  }

  if (project) {
    return (
      <nav className="activity-bar" aria-label="Панель проекта">
        {projectItems.map((item) => (
          <button
            key={item.type}
            type="button"
            className={`activity-item ${activeTab?.type === item.type ? 'active' : ''} ${isTabOpen(item.type) ? 'open' : ''}`}
            onClick={() => openProject(item.type)}
            title={item.label}
          >
            <span className="activity-icon">{item.icon}</span>
          </button>
        ))}
        <div className="activity-spacer" />
        <button type="button" className="activity-item" title="Закрыть проект" onClick={closeProject}>
          <span className="activity-icon">⌂</span>
        </button>
      </nav>
    )
  }

  return (
    <nav className="activity-bar" aria-label="Панель активности">
      {globalItems.map((item) => (
        <button
          key={item.type}
          type="button"
          className={`activity-item ${activeTab?.type === item.type ? 'active' : ''}`}
          onClick={() => openTab(item.type)}
          title={item.label}
        >
          <span className="activity-icon">{item.icon}</span>
        </button>
      ))}
      <div className="activity-spacer" />
      <button
        type="button"
        className="activity-item"
        title="Справка"
        onClick={() => window.open('https://laravel.com/docs', '_blank')}
      >
        <span className="activity-icon">?</span>
      </button>
    </nav>
  )
}
