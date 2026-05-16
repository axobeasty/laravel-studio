import { create } from 'zustand'
import type { DesignerElement, ElementType, DesignerPageFile } from '../types/designer'
import { getDefaultProps } from '../lib/elementRegistry'

const MAX_HISTORY = 50

interface DesignerState {
  elements: DesignerElement[]
  selectedId: string | null
  pageName: string
  pageTitle: string
  layout: string
  useTailwindCdn: boolean
  previewMode: boolean
  savedPages: string[]
  past: DesignerElement[][]
  future: DesignerElement[][]

  addElement: (type: ElementType, props?: Record<string, string>) => void
  selectElement: (id: string | null) => void
  updateElement: (id: string, props: Record<string, string>) => void
  removeElement: (id: string) => void
  duplicateElement: (id: string) => void
  moveElement: (fromIndex: number, toIndex: number) => void
  setPageName: (name: string) => void
  setPageTitle: (title: string) => void
  setLayout: (layout: string) => void
  setUseTailwindCdn: (v: boolean) => void
  setPreviewMode: (v: boolean) => void
  setSavedPages: (pages: string[]) => void
  clearCanvas: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  loadFromFile: (file: DesignerPageFile) => void
  getPagePayload: () => DesignerPageFile
}

let idCounter = 0
const nextId = () => `el-${++idCounter}-${Date.now().toString(36)}`

function cloneElements(elements: DesignerElement[]): DesignerElement[] {
  return JSON.parse(JSON.stringify(elements)) as DesignerElement[]
}

export const useDesignerStore = create<DesignerState>((set, get) => {
  const pushHistory = () => {
    const { elements, past } = get()
    const snapshot = cloneElements(elements)
    const nextPast = [...past, snapshot].slice(-MAX_HISTORY)
    set({ past: nextPast, future: [] })
  }

  return {
    elements: [],
    selectedId: null,
    pageName: 'home',
    pageTitle: 'Главная',
    layout: '',
    useTailwindCdn: true,
    previewMode: false,
    savedPages: [],
    past: [],
    future: [],

    addElement: (type, props) => {
      pushHistory()
      const el: DesignerElement = {
        id: nextId(),
        type,
        props: props ?? getDefaultProps(type)
      }
      set((s) => ({ elements: [...s.elements, el], selectedId: el.id }))
    },

    selectElement: (id) => set({ selectedId: id }),

    updateElement: (id, props) =>
      set((s) => ({
        elements: s.elements.map((e) =>
          e.id === id ? { ...e, props: { ...e.props, ...props } } : e
        )
      })),

    removeElement: (id) => {
      pushHistory()
      set((s) => ({
        elements: s.elements.filter((e) => e.id !== id),
        selectedId: s.selectedId === id ? null : s.selectedId
      }))
    },

    duplicateElement: (id) => {
      const el = get().elements.find((e) => e.id === id)
      if (!el) return
      pushHistory()
      const copy: DesignerElement = {
        ...cloneElements([el])[0],
        id: nextId()
      }
      const idx = get().elements.findIndex((e) => e.id === id)
      const arr = [...get().elements]
      arr.splice(idx + 1, 0, copy)
      set({ elements: arr, selectedId: copy.id })
    },

    moveElement: (from, to) => {
      if (from === to) return
      pushHistory()
      const arr = [...get().elements]
      const [item] = arr.splice(from, 1)
      arr.splice(to, 0, item)
      set({ elements: arr })
    },

    setPageName: (name) => set({ pageName: name }),
    setPageTitle: (title) => set({ pageTitle: title }),
    setLayout: (layout) => set({ layout }),
    setUseTailwindCdn: (v) => set({ useTailwindCdn: v }),
    setPreviewMode: (v) => set({ previewMode: v }),
    setSavedPages: (pages) => set({ savedPages: pages }),

    clearCanvas: () => {
      pushHistory()
      set({ elements: [], selectedId: null })
    },

    undo: () => {
      const { past, elements, future } = get()
      if (past.length === 0) return
      const prev = past[past.length - 1]
      set({
        past: past.slice(0, -1),
        future: [cloneElements(elements), ...future].slice(0, MAX_HISTORY),
        elements: cloneElements(prev),
        selectedId: null
      })
    },

    redo: () => {
      const { future, elements, past } = get()
      if (future.length === 0) return
      const next = future[0]
      set({
        future: future.slice(1),
        past: [...past, cloneElements(elements)].slice(-MAX_HISTORY),
        elements: cloneElements(next),
        selectedId: null
      })
    },

    canUndo: () => get().past.length > 0,
    canRedo: () => get().future.length > 0,

    loadFromFile: (file) => {
      idCounter = file.elements.length
      set({
        pageName: file.pageName,
        pageTitle: file.pageTitle,
        layout: file.layout,
        useTailwindCdn: file.useTailwindCdn,
        elements: cloneElements(file.elements as DesignerElement[]),
        selectedId: null,
        past: [],
        future: []
      })
    },

    getPagePayload: () => {
      const s = get()
      return {
        formatVersion: 1 as const,
        pageName: s.pageName,
        pageTitle: s.pageTitle,
        layout: s.layout,
        useTailwindCdn: s.useTailwindCdn,
        elements: cloneElements(s.elements),
        updatedAt: new Date().toISOString()
      }
    }
  }
})
