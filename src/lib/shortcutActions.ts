import type { ShortcutId } from '../types/keybindings'
import {
  menuNewProject,
  menuOpenProject,
  menuCloseProject,
  menuExit,
  menuToggleSidebar,
  menuToggleOutput,
  menuOpenProjectExplorer,
  menuOpenTerminal,
  menuExplorerCommand
} from './menuActions'

export function executeShortcut(
  id: ShortcutId,
  ctx: { hasProject: boolean; hasSelection: boolean }
): boolean {
  switch (id) {
    case 'file.newProject':
      void menuNewProject()
      return true
    case 'file.openProject':
      void menuOpenProject()
      return true
    case 'file.closeProject':
      if (!ctx.hasProject) return false
      menuCloseProject()
      return true
    case 'file.exit':
      menuExit()
      return true
    case 'edit.newFile':
      if (!ctx.hasProject) return false
      menuExplorerCommand('newFile')
      return true
    case 'edit.rename':
      if (!ctx.hasSelection) return false
      menuExplorerCommand('rename')
      return true
    case 'edit.delete':
      if (!ctx.hasSelection) return false
      menuExplorerCommand('delete')
      return true
    case 'edit.refresh':
      if (!ctx.hasProject) return false
      menuExplorerCommand('refresh')
      return true
    case 'view.toggleSidebar':
      menuToggleSidebar()
      return true
    case 'view.toggleOutput':
      menuToggleOutput()
      return true
    case 'view.explorer':
      if (!ctx.hasProject) return false
      menuOpenProjectExplorer()
      return true
    case 'terminal.open':
      if (!ctx.hasProject) return false
      void menuOpenTerminal()
      return true
    default:
      return false
  }
}
