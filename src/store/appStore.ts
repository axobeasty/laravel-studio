import { create } from 'zustand'
import type { ProjectInfo, FileTreeNode } from '../types/project'
import type { ExplorerCommand } from '../types/explorer'
import { useTabsStore, openProjectTab, openGlobalTab } from './tabsStore'

export type ViewId = 'welcome' | 'wizard' | 'projects' | 'settings' | 'project'
export type ProjectPanel = 'overview' | 'explorer' | 'settings' | 'designer'

interface AppState {
  sidebarVisible: boolean
  panelVisible: boolean
  panelContent: 'output' | 'properties' | null
  outputLog: string
  project: ProjectInfo | null
  fileTree: FileTreeNode[]
  selectedPath: string | null
  recentProjects: ProjectInfo[]
  projectLoadError: string | null
  explorerCommand: ExplorerCommand | null

  /** @deprecated используйте openGlobalTab / openProjectTab */
  setActiveView: (view: ViewId) => void
  /** @deprecated используйте openProjectTab */
  setProjectPanel: (panel: ProjectPanel) => void
  toggleSidebar: () => void
  setPanel: (visible: boolean, content?: 'output' | 'properties' | null) => void
  appendOutput: (text: string) => void
  clearOutput: () => void
  openProject: (info: ProjectInfo) => void
  closeProject: () => void
  setFileTree: (tree: FileTreeNode[]) => void
  setSelectedPath: (path: string | null) => void
  setRecentProjects: (list: ProjectInfo[]) => void
  updateProjectMeta: (meta: ProjectInfo['meta']) => void
  setProjectLoadError: (error: string | null) => void
  requestExplorerCommand: (command: ExplorerCommand) => void
  clearExplorerCommand: () => void
}

function isValidProjectInfo(info: unknown): info is ProjectInfo {
  if (!info || typeof info !== 'object') return false
  const p = info as ProjectInfo
  return Boolean(
    p.rootPath &&
    p.filePath &&
    p.meta &&
    p.meta.name &&
    p.meta.formatVersion === 1
  )
}

const viewToTab = {
  welcome: 'welcome' as const,
  wizard: 'wizard' as const,
  projects: 'projects' as const,
  settings: 'app-settings' as const,
  project: 'project-overview' as const
}

export const useAppStore = create<AppState>((set, get) => ({
  sidebarVisible: true,
  panelVisible: false,
  panelContent: null,
  outputLog: '',
  project: null,
  fileTree: [],
  selectedPath: null,
  recentProjects: [],
  projectLoadError: null,
  explorerCommand: null,

  setActiveView: (view) => {
    set({ projectLoadError: null })
    if (view === 'project') {
      const p = get().project
      if (p) openProjectTab('overview', p.meta.name)
      else openGlobalTab('projects')
    } else {
      openGlobalTab(viewToTab[view])
    }
  },

  setProjectPanel: (panel) => {
    const p = get().project
    if (!p) {
      set({ projectLoadError: 'Сначала откройте проект' })
      openGlobalTab('projects')
      return
    }
    set({ projectLoadError: null })
    openProjectTab(panel, p.meta.name)
  },

  toggleSidebar: () => set((s) => ({ sidebarVisible: !s.sidebarVisible })),
  setPanel: (visible, content = null) =>
    set({ panelVisible: visible, panelContent: content }),
  appendOutput: (text) =>
    set((s) => ({ outputLog: s.outputLog + text, panelVisible: true, panelContent: 'output' })),
  clearOutput: () => set({ outputLog: '' }),

  openProject: (info) => {
    if (!isValidProjectInfo(info)) {
      set({
        project: null,
        projectLoadError: 'Некорректные данные проекта'
      })
      openGlobalTab('projects')
      return
    }
    useTabsStore.getState().closeProjectTabs()
    set({
      project: info,
      selectedPath: null,
      projectLoadError: null
    })
    openProjectTab('overview', info.meta.name)
  },

  closeProject: () => {
    useTabsStore.getState().closeProjectTabs()
    set({
      project: null,
      fileTree: [],
      selectedPath: null,
      projectLoadError: null
    })
    openGlobalTab('welcome')
  },

  setFileTree: (tree) => set({ fileTree: tree }),
  setSelectedPath: (path) => set({ selectedPath: path }),
  setRecentProjects: (list) => set({ recentProjects: list }),
  updateProjectMeta: (meta) =>
    set((s) => (s.project ? { project: { ...s.project, meta } } : {})),
  setProjectLoadError: (error) => set({ projectLoadError: error }),

  requestExplorerCommand: (command) => set({ explorerCommand: command }),
  clearExplorerCommand: () => set({ explorerCommand: null })
}))

export async function refreshFileTree(): Promise<void> {
  const { project, setFileTree } = useAppStore.getState()
  if (!project) return
  try {
    const tree = await window.laravelStudio?.project.getTree(project.rootPath)
    if (tree) setFileTree(tree)
  } catch {
    setFileTree([])
  }
}

export async function loadProject(payload: {
  projectRoot?: string
  projectFile?: string
}): Promise<boolean> {
  const { appendOutput, setPanel, openProject, setProjectLoadError } = useAppStore.getState()
  const api = window.laravelStudio?.project

  if (!api) {
    const msg = 'Ошибка: LaravelStudio API недоступен. Перезапустите приложение.'
    setProjectLoadError(msg)
    appendOutput(`\n✗ ${msg}\n`)
    setPanel(true, 'output')
    return false
  }

  let info = null

  if (payload.projectFile) {
    info = await api.open({ projectFile: payload.projectFile })
  }
  if (!info && payload.projectRoot) {
    info = await api.open({ projectRoot: payload.projectRoot })
  }

  if (!info || !isValidProjectInfo(info)) {
    const msg = `Не удалось открыть проект.\nПроверьте папку Laravel (наличие artisan) или файл .laravelstudio`
    setProjectLoadError(msg)
    appendOutput(`\n✗ ${msg}\n`)
    setPanel(true, 'output')
    return false
  }

  openProject(info)
  await refreshFileTree()
  return true
}
