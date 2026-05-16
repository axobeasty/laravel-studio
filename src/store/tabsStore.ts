import { create } from 'zustand'
import {
  type TabType,
  type EditorTab,
  TAB_META,
  tabIdForType,
  isProjectTabType
} from '../types/tabs'

interface TabsState {
  tabs: EditorTab[]
  activeTabId: string | null

  openTab: (type: TabType, title?: string) => void
  closeTab: (id: string) => void
  setActiveTab: (id: string) => void
  closeProjectTabs: () => void
  getActiveTab: () => EditorTab | null
  isTabOpen: (type: TabType) => boolean
}

function buildTab(type: TabType, title?: string): EditorTab {
  const meta = TAB_META[type]
  return {
    id: tabIdForType(type),
    type,
    title: title ?? meta.title,
    icon: meta.icon,
    closable: meta.closable
  }
}

const welcomeTab = buildTab('welcome')

export const useTabsStore = create<TabsState>((set, get) => ({
  tabs: [welcomeTab],
  activeTabId: welcomeTab.id,

  openTab: (type, title) => {
    const id = tabIdForType(type)
    const { tabs } = get()
    const existing = tabs.find((t) => t.id === id)
    if (existing) {
      if (title) {
        set({
          tabs: tabs.map((t) => (t.id === id ? { ...t, title } : t)),
          activeTabId: id
        })
      } else {
        set({ activeTabId: id })
      }
      return
    }
    const tab = buildTab(type, title)
    set({ tabs: [...tabs, tab], activeTabId: id })
  },

  closeTab: (id) => {
    const { tabs, activeTabId } = get()
    const tab = tabs.find((t) => t.id === id)
    if (!tab || !tab.closable) return

    let nextTabs = tabs.filter((t) => t.id !== id)

    if (nextTabs.length === 0) {
      nextTabs = [welcomeTab]
      set({ tabs: nextTabs, activeTabId: welcomeTab.id })
      return
    }

    let nextActive = activeTabId
    if (activeTabId === id) {
      const closedIndex = tabs.findIndex((t) => t.id === id)
      const fallback = nextTabs[Math.min(closedIndex, nextTabs.length - 1)] ?? nextTabs[nextTabs.length - 1]
      nextActive = fallback.id
    }

    set({ tabs: nextTabs, activeTabId: nextActive })
  },

  setActiveTab: (id) => {
    if (get().tabs.some((t) => t.id === id)) {
      set({ activeTabId: id })
    }
  },

  closeProjectTabs: () => {
    const { tabs, activeTabId } = get()
    const nextTabs = tabs.filter((t) => !isProjectTabType(t.type))
    const hasWelcome = nextTabs.some((t) => t.type === 'welcome')
    const finalTabs = hasWelcome ? nextTabs : [welcomeTab, ...nextTabs]

    let nextActive = activeTabId
    if (!nextActive || !finalTabs.some((t) => t.id === nextActive)) {
      nextActive = finalTabs[finalTabs.length - 1]?.id ?? welcomeTab.id
    }
    if (activeTabId && isProjectTabType(tabs.find((t) => t.id === activeTabId)?.type ?? 'welcome')) {
      nextActive = finalTabs[finalTabs.length - 1]?.id ?? welcomeTab.id
    }

    set({ tabs: finalTabs, activeTabId: nextActive })
  },

  getActiveTab: () => {
    const { tabs, activeTabId } = get()
    return tabs.find((t) => t.id === activeTabId) ?? null
  },

  isTabOpen: (type) => get().tabs.some((t) => t.type === type)
}))

export function openGlobalTab(
  type: 'welcome' | 'wizard' | 'projects' | 'app-settings'
): void {
  useTabsStore.getState().openTab(type)
}

export function openProjectTab(
  panel: 'overview' | 'explorer' | 'settings' | 'designer',
  projectName?: string
): void {
  const map = {
    overview: 'project-overview' as const,
    explorer: 'project-explorer' as const,
    settings: 'project-settings' as const,
    designer: 'project-designer' as const
  }
  const tabType = map[panel]
  const meta = TAB_META[tabType]
  const title = projectName ? `${projectName} — ${meta.title}` : meta.title
  useTabsStore.getState().openTab(tabType, title)
}
