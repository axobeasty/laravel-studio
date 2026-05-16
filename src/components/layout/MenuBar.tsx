import { useCallback, useEffect, useRef, useState } from 'react'
import { useAppStore } from '../../store/appStore'
import { useSettingsStore } from '../../store/settingsStore'
import type { ShortcutId } from '../../types/keybindings'
import { getShortcutLabel } from '../../lib/keybindings'
import {
  menuNewProject,
  menuOpenProject,
  menuOpenFolder,
  menuOpenRecent,
  menuCloseProject,
  menuExit,
  menuToggleSidebar,
  menuToggleOutput,
  menuClearOutput,
  menuOpenWelcome,
  menuOpenProjects,
  menuOpenAppSettings,
  menuOpenProjectOverview,
  menuOpenProjectExplorer,
  menuOpenDesigner,
  menuOpenProjectSettings,
  menuExplorerCommand,
  menuOpenProjectFolder,
  menuOpenTerminal,
  menuRunArtisan,
  menuRunComposer,
  menuCheckRequirements
} from '../../lib/menuActions'
import './MenuBar.css'

type MenuId = 'file' | 'edit' | 'view' | 'terminal' | 'help'

interface MenuEntry {
  label: string
  shortcutId?: ShortcutId
  separator?: boolean
  disabled?: boolean
  action?: () => void | Promise<void>
  submenu?: MenuEntry[]
}

function useHasProject(): boolean {
  return useAppStore((s) => s.project !== null)
}

function useHasSelection(): boolean {
  return useAppStore((s) => s.selectedPath !== null)
}

export function MenuBar() {
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null)
  const barRef = useRef<HTMLElement>(null)
  const hasProject = useHasProject()
  const hasSelection = useHasSelection()
  const recentProjects = useAppStore((s) => s.recentProjects)
  const sidebarVisible = useAppStore((s) => s.sidebarVisible)
  const panelVisible = useAppStore((s) => s.panelVisible)
  const keybindings = useSettingsStore((s) => s.keybindings)

  const closeMenu = useCallback(() => setOpenMenu(null), [])

  const run = useCallback(
    async (action?: () => void | Promise<void>) => {
      closeMenu()
      if (action) await action()
    },
    [closeMenu]
  )

  const shortcut = (id: ShortcutId) => {
    const label = getShortcutLabel(id, keybindings)
    return label || undefined
  }

  const fileMenu: MenuEntry[] = [
    { label: 'Новый проект…', shortcutId: 'file.newProject', action: menuNewProject },
    { separator: true, label: '' },
    { label: 'Открыть проект…', shortcutId: 'file.openProject', action: menuOpenProject },
    { label: 'Открыть папку…', action: menuOpenFolder },
    {
      label: 'Недавние',
      disabled: recentProjects.length === 0,
      submenu: recentProjects.map((p) => ({
        label: p.meta.name,
        action: () => menuOpenRecent(p.filePath)
      }))
    },
    { separator: true, label: '' },
    {
      label: 'Закрыть проект',
      shortcutId: 'file.closeProject',
      disabled: !hasProject,
      action: menuCloseProject
    },
    {
      label: 'Открыть папку в проводнике',
      disabled: !hasProject,
      action: menuOpenProjectFolder
    },
    { separator: true, label: '' },
    { label: 'Выход', shortcutId: 'file.exit', action: menuExit }
  ]

  const editMenu: MenuEntry[] = [
    {
      label: 'Новый файл',
      shortcutId: 'edit.newFile',
      disabled: !hasProject,
      action: () => menuExplorerCommand('newFile')
    },
    {
      label: 'Новая папка',
      disabled: !hasProject,
      action: () => menuExplorerCommand('newFolder')
    },
    {
      label: 'Шаблон Laravel…',
      disabled: !hasProject,
      action: () => menuExplorerCommand('template')
    },
    { separator: true, label: '' },
    {
      label: 'Переименовать',
      shortcutId: 'edit.rename',
      disabled: !hasSelection,
      action: () => menuExplorerCommand('rename')
    },
    {
      label: 'Удалить',
      shortcutId: 'edit.delete',
      disabled: !hasSelection,
      action: () => menuExplorerCommand('delete')
    },
    { separator: true, label: '' },
    {
      label: 'Обновить дерево',
      shortcutId: 'edit.refresh',
      disabled: !hasProject,
      action: () => menuExplorerCommand('refresh')
    }
  ]

  const viewMenu: MenuEntry[] = [
    { label: 'Главная', action: menuOpenWelcome },
    { label: 'Проекты', action: menuOpenProjects },
    { separator: true, label: '' },
    {
      label: 'Обзор проекта',
      disabled: !hasProject,
      action: menuOpenProjectOverview
    },
    {
      label: 'Проводник',
      shortcutId: 'view.explorer',
      disabled: !hasProject,
      action: menuOpenProjectExplorer
    },
    {
      label: 'Дизайнер страниц',
      disabled: !hasProject,
      action: menuOpenDesigner
    },
    {
      label: 'Настройки проекта',
      disabled: !hasProject,
      action: menuOpenProjectSettings
    },
    { separator: true, label: '' },
    {
      label: sidebarVisible ? 'Скрыть боковую панель' : 'Показать боковую панель',
      shortcutId: 'view.toggleSidebar',
      action: menuToggleSidebar
    },
    {
      label: panelVisible ? 'Скрыть панель вывода' : 'Показать панель вывода',
      shortcutId: 'view.toggleOutput',
      action: menuToggleOutput
    },
    { label: 'Очистить вывод', action: menuClearOutput },
    { separator: true, label: '' },
    { label: 'Настройки приложения', action: menuOpenAppSettings }
  ]

  const terminalMenu: MenuEntry[] = [
    {
      label: 'Открыть терминал в папке проекта',
      shortcutId: 'terminal.open',
      disabled: !hasProject,
      action: menuOpenTerminal
    },
    { separator: true, label: '' },
    {
      label: 'php artisan serve',
      disabled: !hasProject,
      action: () => menuRunArtisan(['serve'])
    },
    {
      label: 'php artisan migrate',
      disabled: !hasProject,
      action: () => menuRunArtisan(['migrate'])
    },
    {
      label: 'php artisan migrate:fresh --seed',
      disabled: !hasProject,
      action: () => menuRunArtisan(['migrate:fresh', '--seed'])
    },
    {
      label: 'php artisan route:list',
      disabled: !hasProject,
      action: () => menuRunArtisan(['route:list'])
    },
    {
      label: 'php artisan optimize:clear',
      disabled: !hasProject,
      action: () => menuRunArtisan(['optimize:clear'])
    },
    { separator: true, label: '' },
    {
      label: 'composer install',
      disabled: !hasProject,
      action: () => menuRunComposer(['install'])
    },
    {
      label: 'composer update',
      disabled: !hasProject,
      action: () => menuRunComposer(['update'])
    },
    { separator: true, label: '' },
    { label: 'Проверить PHP и Composer', action: menuCheckRequirements }
  ]

  const helpMenu: MenuEntry[] = [
    { label: 'Документация Laravel', action: () => window.open('https://laravel.com/docs', '_blank') },
    { label: 'Laravel Artisan', action: () => window.open('https://laravel.com/docs/artisan', '_blank') },
    { separator: true, label: '' },
    {
      label: 'О LaravelStudio',
      action: () => {
        const { appendOutput, setPanel } = useAppStore.getState()
        appendOutput(
          '\n── LaravelStudio ──\nВерсия 0.1.0\nIDE для создания Laravel-проектов без кода.\n'
        )
        setPanel(true, 'output')
      }
    }
  ]

  const menus: { id: MenuId; title: string; items: MenuEntry[] }[] = [
    { id: 'file', title: 'Файл', items: fileMenu },
    { id: 'edit', title: 'Правка', items: editMenu },
    { id: 'view', title: 'Вид', items: viewMenu },
    { id: 'terminal', title: 'Терминал', items: terminalMenu },
    { id: 'help', title: 'Справка', items: helpMenu }
  ]

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        closeMenu()
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [closeMenu])

  const renderItems = (items: MenuEntry[], depth = 0) =>
    items.map((item, i) => {
      if (item.separator) {
        return <li key={`sep-${i}`} className="menubar-sep" role="separator" />
      }
      if (item.submenu && item.submenu.length > 0) {
        return (
          <li key={item.label} className="menubar-item has-submenu">
            <span className="menubar-entry">
              {item.label}
              <span className="menubar-arrow">▶</span>
            </span>
            <ul className={`menubar-dropdown menubar-dropdown-sub depth-${depth}`}>
              {renderItems(item.submenu, depth + 1)}
            </ul>
          </li>
        )
      }
      const shortcutText = item.shortcutId ? shortcut(item.shortcutId) : undefined
      return (
        <li key={item.label} className="menubar-item">
          <button
            type="button"
            className="menubar-entry"
            disabled={item.disabled}
            onClick={() => void run(item.action)}
          >
            <span className="menubar-entry-label">{item.label}</span>
            {shortcutText && <span className="menubar-shortcut">{shortcutText}</span>}
          </button>
        </li>
      )
    })

  return (
    <nav className="menubar" ref={barRef} aria-label="Главное меню">
      {menus.map((menu) => (
        <div key={menu.id} className="menubar-root">
          <button
            type="button"
            className={`menubar-trigger ${openMenu === menu.id ? 'open' : ''}`}
            onClick={() => setOpenMenu((m) => (m === menu.id ? null : menu.id))}
            onMouseEnter={() => {
              if (openMenu) setOpenMenu(menu.id)
            }}
          >
            {menu.title}
          </button>
          {openMenu === menu.id && (
            <ul className="menubar-dropdown" role="menu">
              {renderItems(menu.items)}
            </ul>
          )}
        </div>
      ))}
    </nav>
  )
}
