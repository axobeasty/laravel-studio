export const SHORTCUT_DEFINITIONS = [
  { id: 'file.newProject', label: 'Новый проект', category: 'Файл', defaultKey: 'Ctrl+Shift+N' },
  { id: 'file.openProject', label: 'Открыть проект', category: 'Файл', defaultKey: 'Ctrl+O' },
  { id: 'file.closeProject', label: 'Закрыть проект', category: 'Файл', defaultKey: 'Ctrl+W' },
  { id: 'file.exit', label: 'Выход', category: 'Файл', defaultKey: 'Alt+F4' },
  { id: 'edit.newFile', label: 'Новый файл', category: 'Правка', defaultKey: 'Ctrl+N' },
  { id: 'edit.rename', label: 'Переименовать', category: 'Правка', defaultKey: 'F2' },
  { id: 'edit.delete', label: 'Удалить', category: 'Правка', defaultKey: 'Del' },
  { id: 'edit.refresh', label: 'Обновить дерево файлов', category: 'Правка', defaultKey: 'F5' },
  { id: 'view.toggleSidebar', label: 'Боковая панель', category: 'Вид', defaultKey: 'Ctrl+B' },
  { id: 'view.toggleOutput', label: 'Панель вывода', category: 'Вид', defaultKey: 'Ctrl+Shift+U' },
  { id: 'view.explorer', label: 'Проводник проекта', category: 'Вид', defaultKey: 'Ctrl+Shift+E' },
  { id: 'terminal.open', label: 'Терминал в папке проекта', category: 'Терминал', defaultKey: 'Ctrl+`' }
] as const

export type ShortcutId = (typeof SHORTCUT_DEFINITIONS)[number]['id']

export type SettingsSection = 'system' | 'keybindings' | 'about'

export function buildDefaultKeybindings(): Record<ShortcutId, string> {
  const map = {} as Record<ShortcutId, string>
  for (const def of SHORTCUT_DEFINITIONS) {
    map[def.id] = def.defaultKey
  }
  return map
}
