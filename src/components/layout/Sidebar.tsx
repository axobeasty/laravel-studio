import { useAppStore } from '../../store/appStore'
import { useSettingsStore } from '../../store/settingsStore'
import { useTabsStore } from '../../store/tabsStore'
import { FileExplorer } from '../project/FileExplorer'
import './Sidebar.css'

export function Sidebar() {
  const sidebarVisible = useAppStore((s) => s.sidebarVisible)
  const project = useAppStore((s) => s.project)
  const activeTabId = useTabsStore((s) => s.activeTabId)
  const tabs = useTabsStore((s) => s.tabs)
  const activeTab = tabs.find((t) => t.id === activeTabId)

  if (!sidebarVisible) return null

  if (project) {
    return (
      <aside className="sidebar sidebar-project">
        <header className="sidebar-header">
          <span>{project.meta.name}</span>
        </header>
        <div className="sidebar-content sidebar-tree-wrap">
          <FileExplorer />
        </div>
      </aside>
    )
  }

  const titles: Record<string, string> = {
    welcome: 'Обозреватель',
    wizard: 'Мастер проекта',
    projects: 'Проекты',
    'app-settings': 'Настройки'
  }

  const tabType = activeTab?.type ?? 'welcome'

  return (
    <aside className="sidebar">
      <header className="sidebar-header">
        <span>{titles[tabType] ?? 'Панель'}</span>
      </header>
      <div className="sidebar-content">
        {tabType === 'wizard' && <WizardSidebar />}
        {tabType === 'welcome' && <WelcomeSidebar />}
        {tabType === 'projects' && <ProjectsSidebar />}
        {tabType === 'app-settings' && <SettingsSidebar />}
      </div>
    </aside>
  )
}

function WelcomeSidebar() {
  return (
    <ul className="sidebar-tree">
      <li className="tree-item expanded">
        <span className="tree-label">🚀 Быстрый старт</span>
        <ul>
          <li className="tree-leaf">Создать новый проект</li>
          <li className="tree-leaf">Открыть файл .laravelstudio</li>
        </ul>
      </li>
    </ul>
  )
}

function WizardSidebar() {
  const steps = [
    '1. Основные параметры',
    '2. База данных',
    '3. Модули и пакеты',
    '4. Создание проекта'
  ]
  return (
    <ul className="sidebar-steps">
      {steps.map((s) => (
        <li key={s} className="sidebar-step">
          {s}
        </li>
      ))}
    </ul>
  )
}

function ProjectsSidebar() {
  return (
    <p className="sidebar-hint">
      Откройте <strong>.laravelstudio</strong> или папку Laravel. Несколько вкладок можно держать открытыми одновременно.
    </p>
  )
}

function SettingsSidebar() {
  const section = useSettingsStore((s) => s.settingsSection)
  const setSettingsSection = useSettingsStore((s) => s.setSettingsSection)

  const items: { id: typeof section; label: string }[] = [
    { id: 'system', label: 'Система' },
    { id: 'keybindings', label: 'Горячие клавиши' },
    { id: 'about', label: 'О программе' }
  ]

  return (
    <ul className="sidebar-tree settings-nav">
      {items.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            className={`tree-leaf settings-nav-btn ${section === item.id ? 'active' : ''}`}
            onClick={() => setSettingsSection(item.id)}
          >
            {item.label}
          </button>
        </li>
      ))}
    </ul>
  )
}
