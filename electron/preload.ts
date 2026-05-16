import { contextBridge, ipcRenderer } from 'electron'

export interface LaravelCreateOptions {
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

export interface SystemRequirements {
  php: { ok: boolean; version?: string }
  composer: { ok: boolean; version?: string }
}

export interface CreateProjectResult {
  success: boolean
  path?: string
  projectFile?: string
  error?: string
}

export interface StudioProjectFile {
  formatVersion: 1
  name: string
  laravelVersion?: string
  database?: string
  modules?: Record<string, boolean>
  appUrl?: string
  appName?: string
  createdAt: string
  updatedAt: string
}

export interface ProjectInfo {
  rootPath: string
  filePath: string
  meta: StudioProjectFile
}

export interface FileTreeNode {
  name: string
  path: string
  type: 'file' | 'directory'
  children?: FileTreeNode[]
}

const api = {
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close: () => ipcRenderer.send('window:close')
  },
  dialog: {
    pickFolder: (): Promise<string | null> => ipcRenderer.invoke('dialog:pickFolder'),
    pickSaveLocation: (defaultName: string): Promise<string | null> =>
      ipcRenderer.invoke('dialog:pickSaveLocation', defaultName)
  },
  system: {
    checkRequirements: (): Promise<SystemRequirements> =>
      ipcRenderer.invoke('system:checkRequirements')
  },
  laravel: {
    createProject: (options: LaravelCreateOptions): Promise<CreateProjectResult> =>
      ipcRenderer.invoke('laravel:createProject', options),
    onProjectLog: (callback: (text: string) => void) => {
      const listener = (_event: Electron.IpcRendererEvent, text: string) => callback(text)
      ipcRenderer.on('laravel:createProject:log', listener)
      return () => {
        ipcRenderer.removeListener('laravel:createProject:log', listener)
      }
    }
  },
  project: {
    open: (payload: { projectRoot?: string; projectFile?: string }): Promise<ProjectInfo | null> =>
      ipcRenderer.invoke('project:open', payload),
    openDialog: (): Promise<ProjectInfo | null> => ipcRenderer.invoke('project:openDialog'),
    openFolderDialog: (): Promise<ProjectInfo | null> =>
      ipcRenderer.invoke('project:openFolderDialog'),
    getRecent: (): Promise<ProjectInfo[]> => ipcRenderer.invoke('project:getRecent'),
    getTree: (rootPath: string): Promise<FileTreeNode[]> =>
      ipcRenderer.invoke('project:getTree', rootPath),
    readEnv: (rootPath: string): Promise<{ content: string; vars: Record<string, string> } | null> =>
      ipcRenderer.invoke('project:readEnv', rootPath),
    writeEnv: (rootPath: string, vars: Record<string, string>): Promise<boolean> =>
      ipcRenderer.invoke('project:writeEnv', { rootPath, vars }),
    saveMeta: (filePath: string, meta: StudioProjectFile): Promise<ProjectInfo | null> =>
      ipcRenderer.invoke('project:saveMeta', { filePath, meta }),
    revealFile: (filePath: string): Promise<void> => ipcRenderer.invoke('project:revealFile', filePath),
    fs: {
      createFile: (payload: { filePath: string; content?: string; projectRoot: string }) =>
        ipcRenderer.invoke('fs:createFile', payload),
      createDirectory: (payload: { dirPath: string; projectRoot: string }) =>
        ipcRenderer.invoke('fs:createDirectory', payload),
      delete: (payload: { targetPath: string; projectRoot: string }) =>
        ipcRenderer.invoke('fs:delete', payload),
      rename: (payload: { oldPath: string; newPath: string; projectRoot: string }) =>
        ipcRenderer.invoke('fs:rename', payload),
      readFile: (filePath: string) => ipcRenderer.invoke('fs:readFile', filePath),
      writeFile: (payload: { filePath: string; content: string; projectRoot: string }) =>
        ipcRenderer.invoke('fs:writeFile', payload),
      createFromTemplate: (payload: {
        projectRoot: string
        templateId: string
        className: string
        targetDir?: string
      }) => ipcRenderer.invoke('fs:createFromTemplate', payload),
      getTemplates: () => ipcRenderer.invoke('fs:getTemplates')
    },
    onOpened: (callback: (info: ProjectInfo) => void) => {
      const listener = (_event: Electron.IpcRendererEvent, info: ProjectInfo) => callback(info)
      ipcRenderer.on('project:opened', listener)
      return () => ipcRenderer.removeListener('project:opened', listener)
    }
  },
  settings: {
    load: (): Promise<{ formatVersion: 1; keybindings?: Record<string, string> }> =>
      ipcRenderer.invoke('settings:load'),
    save: (payload: { formatVersion: 1; keybindings: Record<string, string> }) =>
      ipcRenderer.invoke('settings:save', payload)
  },
  shell: {
    openPath: (path: string) => ipcRenderer.invoke('shell:openPath', path),
    openTerminal: (cwd: string) => ipcRenderer.invoke('shell:openTerminal', cwd),
    runArtisan: (payload: { cwd: string; args: string[] }) =>
      ipcRenderer.invoke('shell:runArtisan', payload),
    runComposer: (payload: { cwd: string; args: string[] }) =>
      ipcRenderer.invoke('shell:runComposer', payload),
    onCommandLog: (callback: (text: string) => void) => {
      const listener = (_event: Electron.IpcRendererEvent, text: string) => callback(text)
      ipcRenderer.on('shell:command:log', listener)
      return () => ipcRenderer.removeListener('shell:command:log', listener)
    }
  },
  designer: {
    listPages: (projectPath: string) => ipcRenderer.invoke('designer:listPages', projectPath),
    loadPage: (payload: { projectPath: string; pageName: string }) =>
      ipcRenderer.invoke('designer:loadPage', payload),
    savePage: (payload: {
      projectPath: string
      page: {
        formatVersion: 1
        pageName: string
        pageTitle: string
        layout: string
        useTailwindCdn: boolean
        elements: unknown[]
        updatedAt: string
      }
    }) => ipcRenderer.invoke('designer:savePage', payload),
    exportBlade: (payload: { projectPath: string; pageName: string; html: string }) =>
      ipcRenderer.invoke('designer:exportBlade', payload)
  }
}

contextBridge.exposeInMainWorld('laravelStudio', api)

export type LaravelStudioAPI = typeof api
