export type ElementType =
  | 'container'
  | 'section'
  | 'heading'
  | 'paragraph'
  | 'button'
  | 'link'
  | 'image'
  | 'input'
  | 'textarea'
  | 'navbar'
  | 'hero'
  | 'card'
  | 'columns'
  | 'grid3'
  | 'list'
  | 'alert'
  | 'badge'
  | 'divider'
  | 'spacer'
  | 'footer'

export interface DesignerElement {
  id: string
  type: ElementType
  props: Record<string, string>
}

export interface DesignerPageFile {
  formatVersion: 1
  pageName: string
  pageTitle: string
  layout: string
  useTailwindCdn: boolean
  elements: DesignerElement[]
  updatedAt: string
}

export type PropFieldType = 'text' | 'textarea' | 'select' | 'color' | 'number'

export interface PropFieldSchema {
  key: string
  label: string
  type: PropFieldType
  options?: { value: string; label: string }[]
  placeholder?: string
}

export interface ElementDefinition {
  type: ElementType
  label: string
  icon: string
  category: 'layout' | 'content' | 'media' | 'forms' | 'navigation'
  defaultProps: Record<string, string>
  propSchema: PropFieldSchema[]
}

export interface ComponentPaletteItem {
  type: ElementType
  label: string
  icon: string
  defaultProps: Record<string, string>
}
