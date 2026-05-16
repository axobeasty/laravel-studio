import { useAppStore, refreshFileTree } from '../store/appStore'
import { useSettingsStore } from '../store/settingsStore'
import { openGlobalTab, openProjectTab } from '../store/tabsStore'

const api = () => window.laravelStudio

export async function menuNewProject(): Promise<void> {
  openGlobalTab('wizard')
}

export async function menuOpenProject(): Promise<void> {
  const info = await api()?.project.openDialog()
  if (info) {
    useAppStore.getState().openProject(info)
    await refreshFileTree()
  }
}

export async function menuOpenFolder(): Promise<void> {
  const info = await api()?.project.openFolderDialog()
  if (info) {
    useAppStore.getState().openProject(info)
    await refreshFileTree()
  }
}

export async function menuOpenRecent(filePath: string): Promise<void> {
  const info = await api()?.project.open({ projectFile: filePath })
  if (info) {
    useAppStore.getState().openProject(info)
    await refreshFileTree()
  }
}

export function menuCloseProject(): void {
  useAppStore.getState().closeProject()
}

export function menuExit(): void {
  api()?.window.close()
}

export function menuToggleSidebar(): void {
  useAppStore.getState().toggleSidebar()
}

export function menuToggleOutput(): void {
  const { panelVisible, setPanel } = useAppStore.getState()
  if (panelVisible) {
    setPanel(false)
  } else {
    setPanel(true, 'output')
  }
}

export function menuClearOutput(): void {
  const { clearOutput, setPanel } = useAppStore.getState()
  clearOutput()
  setPanel(true, 'output')
}

export function menuOpenWelcome(): void {
  openGlobalTab('welcome')
}

export function menuOpenProjects(): void {
  openGlobalTab('projects')
}

export function menuOpenAppSettings(): void {
  useSettingsStore.getState().setSettingsSection('keybindings')
  openGlobalTab('app-settings')
}

export function menuOpenProjectOverview(): void {
  const project = useAppStore.getState().project
  if (!project) {
    openGlobalTab('projects')
    return
  }
  openProjectTab('overview', project.meta.name)
}

export function menuOpenProjectExplorer(): void {
  const project = useAppStore.getState().project
  if (!project) {
    openGlobalTab('projects')
    return
  }
  openProjectTab('explorer', project.meta.name)
}

export function menuOpenDesigner(): void {
  const project = useAppStore.getState().project
  if (!project) {
    openGlobalTab('projects')
    return
  }
  openProjectTab('designer', project.meta.name)
}

export function menuOpenProjectSettings(): void {
  const project = useAppStore.getState().project
  if (!project) {
    openGlobalTab('projects')
    return
  }
  openProjectTab('settings', project.meta.name)
}

export function menuExplorerCommand(
  command: 'newFile' | 'newFolder' | 'rename' | 'delete' | 'template' | 'refresh'
): void {
  const { project, requestExplorerCommand } = useAppStore.getState()
  if (!project) {
    openGlobalTab('projects')
    return
  }
  openProjectTab('explorer', project.meta.name)
  if (command === 'refresh') {
    void refreshFileTree()
    return
  }
  requestExplorerCommand(command)
}

export async function menuOpenProjectFolder(): Promise<void> {
  const root = useAppStore.getState().project?.rootPath
  if (root) await api()?.shell.openPath(root)
}

export async function menuOpenTerminal(): Promise<void> {
  const root = useAppStore.getState().project?.rootPath
  if (!root) return
  await api()?.shell.openTerminal(root)
}

export async function menuRunArtisan(args: string[]): Promise<void> {
  const root = useAppStore.getState().project?.rootPath
  if (!root) return
  const { appendOutput, setPanel } = useAppStore.getState()
  appendOutput(`\n▶ php artisan ${args.join(' ')}\n`)
  setPanel(true, 'output')
  await api()?.shell.runArtisan({ cwd: root, args })
}

export async function menuRunComposer(args: string[]): Promise<void> {
  const root = useAppStore.getState().project?.rootPath
  if (!root) return
  const { appendOutput, setPanel } = useAppStore.getState()
  appendOutput(`\n▶ composer ${args.join(' ')}\n`)
  setPanel(true, 'output')
  await api()?.shell.runComposer({ cwd: root, args })
}

export async function menuCheckRequirements(): Promise<void> {
  const { appendOutput, setPanel } = useAppStore.getState()
  const req = await api()?.system.checkRequirements()
  if (!req) return
  const lines = [
    '\n── Проверка окружения ──\n',
    req.php.ok ? `✓ PHP ${req.php.version}` : '✗ PHP не найден',
    req.composer.ok ? `✓ Composer ${req.composer.version}` : '✗ Composer не найден',
    '\n'
  ]
  appendOutput(lines.join('\n'))
  setPanel(true, 'output')
}
