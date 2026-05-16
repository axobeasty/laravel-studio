import { useEffect } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useDesignerStore } from '../../store/designerStore'
import type { DesignerElement } from '../../types/designer'
import { ElementPreview } from './ElementPreview'
import './DesignCanvas.css'

export function DesignCanvas() {
  const elements = useDesignerStore((s) => s.elements)
  const previewMode = useDesignerStore((s) => s.previewMode)
  const moveElement = useDesignerStore((s) => s.moveElement)
  const selectElement = useDesignerStore((s) => s.selectElement)
  const selectedId = useDesignerStore((s) => s.selectedId)
  const removeElement = useDesignerStore((s) => s.removeElement)
  const duplicateElement = useDesignerStore((s) => s.duplicateElement)
  const undo = useDesignerStore((s) => s.undo)
  const redo = useDesignerStore((s) => s.redo)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT') return

      if (e.key === 'Delete' && selectedId) {
        e.preventDefault()
        removeElement(selectedId)
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedId) {
        e.preventDefault()
        duplicateElement(selectedId)
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault()
        undo()
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
        e.preventDefault()
        redo()
      } else if (e.key === 'Escape') {
        selectElement(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedId, removeElement, duplicateElement, undo, redo, selectElement])

  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = elements.findIndex((e) => e.id === active.id)
    const newIndex = elements.findIndex((e) => e.id === over.id)
    if (oldIndex >= 0 && newIndex >= 0) moveElement(oldIndex, newIndex)
  }

  return (
    <div className="design-canvas-wrap" onClick={() => !previewMode && selectElement(null)}>
      <div className={`design-canvas ${previewMode ? 'preview-only' : ''}`} onClick={(e) => e.stopPropagation()}>
        <header className="canvas-toolbar">
          <span>{previewMode ? 'Предпросмотр' : 'Холст страницы'}</span>
          <span className="canvas-count">{elements.length} эл.</span>
        </header>
        <div className="canvas-preview">
          {elements.length === 0 ? (
            <p className="canvas-empty">
              Добавьте элементы из панели слева — Hero, текст, кнопки, формы и др.
            </p>
          ) : previewMode ? (
            <div className="canvas-live-preview">
              {elements.map((el) => (
                <ElementPreview key={el.id} element={el} />
              ))}
            </div>
          ) : (
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
              <SortableContext items={elements.map((e) => e.id)} strategy={verticalListSortingStrategy}>
                {elements.map((el) => (
                  <SortableBlock key={el.id} element={el} />
                ))}
              </SortableContext>
            </DndContext>
          )}
        </div>
      </div>
    </div>
  )
}

function SortableBlock({ element }: { element: DesignerElement }) {
  const selectedId = useDesignerStore((s) => s.selectedId)
  const selectElement = useDesignerStore((s) => s.selectElement)
  const removeElement = useDesignerStore((s) => s.removeElement)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: element.id
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`canvas-block ${selectedId === element.id ? 'selected' : ''} ${isDragging ? 'dragging' : ''}`}
      onClick={(e) => {
        e.stopPropagation()
        selectElement(element.id)
      }}
    >
      <div className="block-handle" {...attributes} {...listeners} title="Перетащить">
        ⋮⋮
      </div>
      <div className="block-preview">
        <ElementPreview element={element} />
      </div>
      <button
        type="button"
        className="block-delete"
        onClick={(e) => {
          e.stopPropagation()
          removeElement(element.id)
        }}
        title="Удалить"
      >
        ✕
      </button>
    </div>
  )
}
