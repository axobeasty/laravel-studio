export interface FsResult {
  success: boolean
  path?: string
  error?: string
}

export interface LaravelTemplateInfo {
  id: string
  label: string
  category: string
  icon: string
  requiresClassName: boolean
}
