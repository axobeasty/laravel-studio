export type TabType =
  | 'welcome'
  | 'wizard'
  | 'projects'
  | 'app-settings'
  | 'project-overview'
  | 'project-explorer'
  | 'project-settings'
  | 'project-designer'

export interface EditorTab {
  id: string
  type: TabType
  title: string
  icon: string
  closable: boolean
}

export const TAB_META: Record<
  TabType,
  { title: string; icon: string; closable: boolean }
> = {
  welcome: { title: 'Добро пожаловать', icon: '⌂', closable: true },
  wizard: { title: 'Мастер Laravel', icon: '⚡', closable: true },
  projects: { title: 'Проекты', icon: '📁', closable: true },
  'app-settings': { title: 'Настройки', icon: '⚙', closable: true },
  'project-overview': { title: 'Обзор проекта', icon: '📋', closable: true },
  'project-explorer': { title: 'Проводник', icon: '🗂', closable: true },
  'project-settings': { title: 'Настройки проекта', icon: '⚙', closable: true },
  'project-designer': { title: 'Конструктор', icon: '🎨', closable: true }
}

export function isProjectTabType(type: TabType): boolean {
  return type.startsWith('project-')
}

/** Одна вкладка на тип — повторное открытие фокусирует существующую */
export function tabIdForType(type: TabType): string {
  return type
}
