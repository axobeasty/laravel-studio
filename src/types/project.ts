export interface ProjectModules {
  auth?: boolean
  api?: boolean
  breeze?: boolean
  jetstream?: boolean
  redis?: boolean
  queue?: boolean
  mail?: boolean
  testing?: boolean
}

export interface StudioProjectFile {
  formatVersion: 1
  name: string
  laravelVersion?: string
  database?: string
  modules?: ProjectModules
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

export type ProjectPanel = 'overview' | 'explorer' | 'settings' | 'designer'

export const PROJECT_FILE_SUFFIX = '.laravelstudio'
