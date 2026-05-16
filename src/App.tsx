import { useEffect } from 'react'
import { useAppStore, refreshFileTree } from './store/appStore'
import { useTabsStore } from './store/tabsStore'
import { TitleBar } from './components/layout/TitleBar'
import { MenuBar } from './components/layout/MenuBar'
import { ActivityBar } from './components/layout/ActivityBar'
import { Sidebar } from './components/layout/Sidebar'
import { TabBar } from './components/layout/TabBar'
import { TabContent } from './components/layout/TabContent'
import { BottomPanel } from './components/layout/BottomPanel'
import { StatusBar } from './components/layout/StatusBar'
import { useSettingsStore } from './store/settingsStore'
import { useGlobalKeybindings } from './hooks/useGlobalKeybindings'

export default function App() {
  useGlobalKeybindings()
  const openProject = useAppStore((s) => s.openProject)
  const setRecentProjects = useAppStore((s) => s.setRecentProjects)
  const appendOutput = useAppStore((s) => s.appendOutput)
  const activeTabId = useTabsStore((s) => s.activeTabId)
  const tabs = useTabsStore((s) => s.tabs)
  const activeTab = tabs.find((t) => t.id === activeTabId)
  const isDesigner = activeTab?.type === 'project-designer'

  const loadSettings = useSettingsStore((s) => s.loadSettings)

  useEffect(() => {
    if (!window.laravelStudio) {
      console.error('laravelStudio API not available — check preload')
    }
    void loadSettings()
    window.laravelStudio?.project.getRecent().then(setRecentProjects)

    const unsubscribe = window.laravelStudio?.project.onOpened((info) => {
      openProject(info)
      void refreshFileTree()
    })

    const unsubLog = window.laravelStudio?.shell.onCommandLog((text) => {
      appendOutput(text)
    })

    return () => {
      unsubscribe?.()
      unsubLog?.()
    }
  }, [openProject, setRecentProjects, appendOutput, loadSettings])

  return (
    <div className="app-shell">
      <TitleBar />
      <MenuBar />
      <div className="app-body">
        <ActivityBar />
        <Sidebar />
        <div className="main-area">
          <TabBar />
          <div className={`content-panel ${isDesigner ? 'content-panel-fill' : ''}`}>
            <TabContent />
          </div>
          <BottomPanel />
        </div>
      </div>
      <StatusBar />
    </div>
  )
}
