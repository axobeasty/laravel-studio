import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron'
import { join } from 'path'
import { spawn, type ChildProcess } from 'child_process'
import { existsSync, mkdirSync, writeFileSync, readFileSync, statSync } from 'fs'
import {
  PROJECT_FILE_SUFFIX,
  createProjectFile,
  readProjectFile,
  writeProjectFile,
  readDirectoryTree,
  readEnv,
  writeEnv,
  openProjectByRoot,
  resolveProjectFromArg,
  type StudioProjectFile,
  type FileTreeNode
} from './projectFile'
import {
  createFile,
  createDirectory,
  deletePath,
  renamePath,
  readTextFile,
  writeTextFile,
  createFromTemplate
} from './fileSystem'
import { listTemplates } from './laravelTemplates'
import { loadAppSettings, saveAppSettings, type AppSettingsFile } from './appSettings'
import {
  listDesignerPages,
  loadDesignerPage,
  saveDesignerPage,
  type DesignerPageFile
} from './designerPages'

let mainWindow: BrowserWindow | null = null
let pendingProjectFile: string | null = null

export interface ProjectInfoPayload {
  rootPath: string
  filePath: string
  meta: StudioProjectFile
}

function getRecentPath(): string {
  return join(app.getPath('userData'), 'recent-projects.json')
}

function loadRecent(): string[] {
  try {
    const p = getRecentPath()
    if (!existsSync(p)) return []
    return JSON.parse(readFileSync(p, 'utf-8')) as string[]
  } catch {
    return []
  }
}

function addRecent(filePath: string): string[] {
  const list = loadRecent().filter((f) => f !== filePath)
  list.unshift(filePath)
  const trimmed = list.slice(0, 12)
  writeFileSync(getRecentPath(), JSON.stringify(trimmed, null, 2), 'utf-8')
  return trimmed
}

function notifyProjectOpened(info: ProjectInfoPayload): void {
  mainWindow?.webContents.send('project:opened', info)
}

function openProjectFromFile(filePath: string): ProjectInfoPayload | null {
  const info = readProjectFile(filePath)
  if (!info) return null
  addRecent(info.filePath)
  return info
}

function normalizePath(p: string): string {
  return p.replace(/^["']|["']$/g, '').trim()
}

function findProjectFileArg(argv: string[]): string | null {
  for (const raw of argv) {
    const arg = normalizePath(raw)
    const resolved = resolveProjectFromArg(arg)
    if (resolved) return resolved
    if (existsSync(arg)) {
      try {
        if (statSync(arg).isDirectory()) {
          const info = openProjectByRoot(arg)
          if (info) return info.filePath
        }
      } catch {
        /* ignore */
      }
    }
  }
  return null
}

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', (_event, argv) => {
    const file = findProjectFileArg(argv)
    if (file && mainWindow) {
      const info = openProjectFromFile(file)
      if (info) {
        if (mainWindow.isMinimized()) mainWindow.restore()
        mainWindow.focus()
        notifyProjectOpened(info)
      }
    }
  })
}

pendingProjectFile = findProjectFileArg(process.argv)

function getPreloadPath(): string {
  const dir = join(__dirname, '../preload')
  for (const file of ['index.js', 'index.mjs']) {
    const path = join(dir, file)
    if (existsSync(path)) return path
  }
  return join(dir, 'index.mjs')
}

function timestamp(): string {
  return new Date().toLocaleTimeString('ru-RU', { hour12: false })
}

/** Отправляет строку в панель «Вывод» в реальном времени */
function emitLog(text: string): void {
  mainWindow?.webContents.send('laravel:createProject:log', text)
}

function emitStep(message: string): void {
  emitLog(`\n[${timestamp()}] ► ${message}\n`)
}

function emitInfo(message: string): void {
  emitLog(`[${timestamp()}]   ${message}\n`)
}

function emitCmd(command: string): void {
  emitLog(`[${timestamp()}] $ ${command}\n`)
}

function emitOk(message: string): void {
  emitLog(`[${timestamp()}] ✓ ${message}\n`)
}

function emitWarn(message: string): void {
  emitLog(`[${timestamp()}] ⚠ ${message}\n`)
}

function emitError(message: string): void {
  emitLog(`[${timestamp()}] ✗ ${message}\n`)
}

/** Сырой вывод процесса (stdout/stderr) без префикса */
function emitStream(chunk: string): void {
  emitLog(chunk)
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    title: 'LaravelStudio',
    backgroundColor: '#1e1e1e',
    frame: false,
    titleBarStyle: 'hidden',
    webPreferences: {
      preload: getPreloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  mainWindow.webContents.on('did-finish-load', () => {
    if (pendingProjectFile) {
      const file = pendingProjectFile
      pendingProjectFile = null
      const info = openProjectFromFile(file)
      if (info) notifyProjectOpened(info)
    }
  })
}

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('open-file', (event, filePath) => {
  event.preventDefault()
  if (filePath.toLowerCase().endsWith(PROJECT_FILE_SUFFIX)) {
    if (mainWindow) {
      const info = openProjectFromFile(filePath)
      if (info) notifyProjectOpened(info)
    } else {
      pendingProjectFile = filePath
    }
  }
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

ipcMain.on('window:minimize', () => mainWindow?.minimize())
ipcMain.on('window:maximize', () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize()
  else mainWindow?.maximize()
})
ipcMain.on('window:close', () => mainWindow?.close())

ipcMain.handle('dialog:pickFolder', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openDirectory', 'createDirectory']
  })
  return result.canceled ? null : result.filePaths[0]
})

ipcMain.handle('dialog:pickSaveLocation', async (_e, defaultName: string) => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openDirectory', 'createDirectory'],
    title: 'Выберите папку для проекта Laravel'
  })
  if (result.canceled || !result.filePaths[0]) return null
  return join(result.filePaths[0], defaultName)
})

ipcMain.handle('system:checkRequirements', async () => {
  const check = (cmd: string, args: string[]) =>
    new Promise<{ ok: boolean; version?: string }>((resolve) => {
      const proc = spawn(cmd, args, { shell: true })
      let out = ''
      proc.stdout?.on('data', (d) => { out += d.toString() })
      proc.on('close', (code) => {
        resolve({ ok: code === 0, version: out.trim().split('\n')[0] })
      })
      proc.on('error', () => resolve({ ok: false }))
    })

  const [php, composer] = await Promise.all([
    check('php', ['-v']),
    check('composer', ['-V'])
  ])
  return { php, composer }
})

ipcMain.handle('laravel:createProject', async (_e, options: LaravelCreateOptions) => {
  return runLaravelCreate(options)
})

ipcMain.handle('shell:openPath', async (_e, path: string) => {
  await shell.openPath(path)
})

ipcMain.handle('settings:load', async () => loadAppSettings())

ipcMain.handle('settings:save', async (_e, payload: AppSettingsFile) => {
  saveAppSettings(payload)
  return true
})

ipcMain.handle('shell:openTerminal', async (_e, cwd: string) => {
  if (!existsSync(cwd)) return
  if (process.platform === 'win32') {
    spawn('cmd.exe', ['/c', 'start', 'cmd.exe', '/K', `cd /d "${cwd}"`], {
      detached: true,
      shell: true
    }).unref()
  } else {
    spawn(process.env.SHELL || 'bash', ['-c', `cd "${cwd}" && exec ${process.env.SHELL || 'bash'}`], {
      detached: true
    }).unref()
  }
})

ipcMain.handle('shell:runArtisan', async (_e, payload: { cwd: string; args: string[] }) => {
  return runCommandStreaming('php', ['artisan', ...payload.args], payload.cwd, 'shell')
})

ipcMain.handle('shell:runComposer', async (_e, payload: { cwd: string; args: string[] }) => {
  return runCommandStreaming('composer', payload.args, payload.cwd, 'shell')
})

ipcMain.handle('project:open', async (_e, payload: { projectRoot?: string; projectFile?: string }) => {
  const root = payload.projectRoot ? normalizePath(payload.projectRoot) : undefined
  const file = payload.projectFile ? normalizePath(payload.projectFile) : undefined

  if (file && existsSync(file)) {
    const info = openProjectFromFile(file)
    if (info) return info
  }

  if (root && existsSync(root)) {
    const info = openProjectByRoot(root)
    if (info) {
      addRecent(info.filePath)
      return info
    }
  }

  return null
})

ipcMain.handle('project:openDialog', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    title: 'Открыть проект LaravelStudio',
    properties: ['openFile'],
    filters: [{ name: 'LaravelStudio Project', extensions: ['laravelstudio'] }]
  })
  if (result.canceled || !result.filePaths[0]) return null
  return openProjectFromFile(normalizePath(result.filePaths[0]))
})

ipcMain.handle('project:openFolderDialog', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    title: 'Открыть папку Laravel-проекта',
    properties: ['openDirectory']
  })
  if (result.canceled || !result.filePaths[0]) return null
  const root = normalizePath(result.filePaths[0])
  const info = openProjectByRoot(root)
  if (info) {
    addRecent(info.filePath)
    return info
  }
  return null
})

ipcMain.handle('project:getRecent', async () => {
  const recent = loadRecent()
  return recent
    .map((filePath) => readProjectFile(filePath))
    .filter((x): x is ProjectInfoPayload => x !== null)
})

ipcMain.handle('project:getTree', async (_e, rootPath: string) => {
  return readDirectoryTree(rootPath) as FileTreeNode[]
})

ipcMain.handle('project:readEnv', async (_e, rootPath: string) => {
  return readEnv(rootPath)
})

ipcMain.handle('project:writeEnv', async (_e, payload: { rootPath: string; vars: Record<string, string> }) => {
  writeEnv(payload.rootPath, payload.vars)
  return true
})

ipcMain.handle('project:saveMeta', async (_e, payload: { filePath: string; meta: StudioProjectFile }) => {
  writeProjectFile(payload.filePath, payload.meta)
  return readProjectFile(payload.filePath)
})

ipcMain.handle('project:revealFile', async (_e, filePath: string) => {
  shell.showItemInFolder(filePath)
})

ipcMain.handle('fs:createFile', async (_e, payload: { filePath: string; content?: string; projectRoot: string }) => {
  return createFile(normalizePath(payload.filePath), payload.content ?? '', payload.projectRoot)
})

ipcMain.handle('fs:createDirectory', async (_e, payload: { dirPath: string; projectRoot: string }) => {
  return createDirectory(normalizePath(payload.dirPath), payload.projectRoot)
})

ipcMain.handle('fs:delete', async (_e, payload: { targetPath: string; projectRoot: string }) => {
  return deletePath(normalizePath(payload.targetPath), payload.projectRoot)
})

ipcMain.handle('fs:rename', async (_e, payload: { oldPath: string; newPath: string; projectRoot: string }) => {
  return renamePath(normalizePath(payload.oldPath), normalizePath(payload.newPath), payload.projectRoot)
})

ipcMain.handle('fs:readFile', async (_e, filePath: string) => {
  return readTextFile(normalizePath(filePath))
})

ipcMain.handle('fs:writeFile', async (_e, payload: { filePath: string; content: string; projectRoot: string }) => {
  return writeTextFile(normalizePath(payload.filePath), payload.content, payload.projectRoot)
})

ipcMain.handle('fs:createFromTemplate', async (_e, payload: {
  projectRoot: string
  templateId: string
  className: string
  targetDir?: string
}) => {
  return createFromTemplate({
    projectRoot: normalizePath(payload.projectRoot),
    templateId: payload.templateId,
    className: payload.className,
    targetDir: payload.targetDir ? normalizePath(payload.targetDir) : undefined
  })
})

ipcMain.handle('fs:getTemplates', async () => {
  return listTemplates().map((t) => ({
    id: t.id,
    label: t.label,
    category: t.category,
    icon: t.icon,
    requiresClassName: t.requiresClassName
  }))
})

ipcMain.handle('designer:listPages', async (_e, projectPath: string) => {
  return listDesignerPages(projectPath)
})

ipcMain.handle(
  'designer:loadPage',
  async (_e, payload: { projectPath: string; pageName: string }) => {
    return loadDesignerPage(payload.projectPath, payload.pageName)
  }
)

ipcMain.handle(
  'designer:savePage',
  async (_e, payload: { projectPath: string; page: DesignerPageFile }) => {
    return saveDesignerPage(payload.projectPath, payload.page)
  }
)

ipcMain.handle(
  'designer:exportBlade',
  async (_e, payload: { projectPath: string; pageName: string; html: string }) => {
    const viewsDir = join(payload.projectPath, 'resources', 'views', 'studio')
    if (!existsSync(viewsDir)) mkdirSync(viewsDir, { recursive: true })
    const filePath = join(viewsDir, `${payload.pageName}.blade.php`)
    writeFileSync(filePath, payload.html, 'utf-8')
    return filePath
  }
)

interface LaravelCreateOptions {
  projectPath: string
  projectName: string
  laravelVersion: string
  database: string
  auth: boolean
  api: boolean
  breeze: boolean
  jetstream: boolean
  redis: boolean
  queue: boolean
  mail: boolean
  testing: boolean
}

interface CreateProjectResult {
  success: boolean
  path?: string
  projectFile?: string
  error?: string
}

async function runLaravelCreate(options: LaravelCreateOptions): Promise<CreateProjectResult> {
  const projectDir = join(options.projectPath, options.projectName)

  emitStep('Запуск мастера создания проекта')
  emitInfo(`Проект: ${options.projectName}`)
  emitInfo(`Папка: ${options.projectPath}`)
  emitInfo(`Laravel: ${options.laravelVersion}`)
  emitInfo(`База данных: ${options.database}`)

  const modules = [
    options.auth && 'Аутентификация',
    options.breeze && 'Breeze',
    options.jetstream && 'Jetstream',
    options.api && 'API',
    options.redis && 'Redis',
    options.queue && 'Очереди',
    options.mail && 'Почта',
    options.testing && 'Тестирование'
  ].filter(Boolean)
  emitInfo(`Модули: ${modules.length ? modules.join(', ') : 'базовый набор'}`)

  emitStep('Проверка папки назначения')
  if (existsSync(projectDir)) {
    emitError(`Папка уже существует: ${projectDir}`)
    return { success: false, error: 'Папка уже существует' }
  }
  emitOk('Папка свободна, можно продолжать')

  emitStep('Скачивание и установка Laravel (composer create-project)')
  emitInfo('Это может занять несколько минут…')
  const createArgs = ['create-project', `laravel/laravel=${options.laravelVersion}`, options.projectName]
  const createCmd = `composer ${createArgs.join(' ')}`
  emitCmd(createCmd)

  const createCode = await runCommandStreaming('composer', createArgs, options.projectPath)
  if (createCode !== 0) {
    emitError(`composer create-project завершился с кодом ${createCode}`)
    return { success: false, error: `Ошибка установки (код ${createCode})` }
  }
  emitOk('Ядро Laravel установлено')

  let projectFilePath = ''
  emitStep('Создание файла проекта LaravelStudio')
  try {
    projectFilePath = createProjectFile(projectDir, {
      name: options.projectName,
      laravelVersion: options.laravelVersion,
      database: options.database,
      modules: {
        auth: options.auth,
        api: options.api,
        breeze: options.breeze,
        jetstream: options.jetstream,
        redis: options.redis,
        queue: options.queue,
        mail: options.mail,
        testing: options.testing
      }
    })
    emitOk(`Файл проекта: ${projectFilePath}`)
    addRecent(projectFilePath)
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    emitError(`Не удалось создать файл .laravelstudio: ${msg}`)
  }

  if (options.breeze) {
    emitStep('Установка пакета Laravel Breeze')
    emitCmd('composer require laravel/breeze --dev')
    const code = await runCommandStreaming('composer', ['require', 'laravel/breeze', '--dev'], projectDir)
    if (code !== 0) {
      emitWarn('Не удалось установить Breeze — установите вручную')
    } else {
      emitOk('Пакет laravel/breeze установлен')
      emitStep('Настройка Breeze (artisan breeze:install)')
      emitCmd('php artisan breeze:install blade --no-interaction')
      const breezeCode = await runCommandStreaming(
        'php',
        ['artisan', 'breeze:install', 'blade', '--no-interaction'],
        projectDir
      )
      if (breezeCode === 0) emitOk('Breeze настроен (Blade + Tailwind)')
      else emitWarn('breeze:install завершился с ошибкой — выполните вручную в терминале')
    }
  }

  if (options.jetstream) {
    emitStep('Установка пакета Laravel Jetstream')
    emitCmd('composer require laravel/jetstream')
    const code = await runCommandStreaming('composer', ['require', 'laravel/jetstream'], projectDir)
    if (code !== 0) {
      emitWarn('Не удалось установить Jetstream — установите вручную')
    } else {
      emitOk('Пакет laravel/jetstream установлен')
      emitInfo('Запустите: php artisan jetstream:install livewire')
    }
  }

  if (options.api) {
    emitStep('Подготовка API (Sanctum)')
    emitInfo('Sanctum входит в состав Laravel — настройте routes/api.php при необходимости')
    emitOk('API-режим отмечен в настройках проекта')
  }

  if (options.redis) {
    emitInfo('Redis: укажите REDIS_HOST в .env после создания')
  }
  if (options.queue) {
    emitInfo('Очереди: настройте QUEUE_CONNECTION в .env')
  }
  if (options.mail) {
    emitInfo('Почта: настройте MAIL_* в .env')
  }

  emitStep('Проверка результата')
  const envPath = join(projectDir, '.env')
  if (existsSync(envPath)) {
    emitOk(`Файл .env создан`)
    emitInfo(`Рекомендуемая БД: ${options.database} — отредактируйте DB_* в .env`)
  } else {
    emitWarn('Файл .env не найден — скопируйте из .env.example')
  }

  if (existsSync(join(projectDir, 'artisan'))) {
    emitOk('Файл artisan найден — проект готов')
  }

  emitStep('Создание проекта завершено')
  emitOk(`Путь: ${projectDir}`)

  return { success: true, path: projectDir, projectFile: projectFilePath || undefined }
}

function runCommandStreaming(
  cmd: string,
  args: string[],
  cwd: string,
  logChannel: 'laravel' | 'shell' = 'laravel'
): Promise<number> {
  const streamOut = (chunk: string) => {
    if (logChannel === 'shell') {
      mainWindow?.webContents.send('shell:command:log', chunk)
    } else {
      emitStream(chunk)
    }
  }

  return new Promise((resolve) => {
    let proc: ChildProcess
    try {
      proc = spawn(cmd, args, { cwd, shell: true })
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      emitError(`Не удалось запустить ${cmd}: ${msg}`)
      resolve(1)
      return
    }

    proc.stdout?.on('data', (d) => streamOut(d.toString()))
    proc.stderr?.on('data', (d) => streamOut(d.toString()))

    proc.on('close', (code) => {
      emitInfo(`Процесс завершён (код ${code ?? 0})`)
      resolve(code ?? 1)
    })

    proc.on('error', (err) => {
      emitError(`${cmd}: ${err.message}`)
      resolve(1)
    })
  })
}
