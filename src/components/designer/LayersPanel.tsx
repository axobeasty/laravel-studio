import { useDesignerStore } from '../../store/designerStore'
import { getElementDefinition } from '../../lib/elementRegistry'
import './LayersPanel.css'

export function LayersPanel() {
  const elements = useDesignerStore((s) => s.elements)
  const selectedId = useDesignerStore((s) => s.selectedId)
  const selectElement = useDesignerStore((s) => s.selectElement)
  const moveElement = useDesignerStore((s) => s.moveElement)
  const removeElement = useDesignerStore((s) => s.removeElement)

  if (elements.length === 0) {
    return <p className="layers-empty">Нет элементов</p>
  }

  return (
    <ul className="layers-list">
      {elements.map((el, index) => {
        const def = getElementDefinition(el.type)
        return (
          <li
            key={el.id}
            className={`layers-item ${selectedId === el.id ? 'selected' : ''}`}
            onClick={() => selectElement(el.id)}
          >
            <span className="layers-icon">{def?.icon ?? '•'}</span>
            <span className="layers-label">{def?.label ?? el.type}</span>
            <span className="layers-actions">
              <button
                type="button"
                title="Вверх"
                disabled={index === 0}
                onClick={(e) => {
                  e.stopPropagation()
                  moveElement(index, index - 1)
                }}
              >
                ↑
              </button>
              <button
                type="button"
                title="Вниз"
                disabled={index === elements.length - 1}
                onClick={(e) => {
                  e.stopPropagation()
                  moveElement(index, index + 1)
                }}
              >
                ↓
              </button>
              <button
                type="button"
                title="Удалить"
                className="layers-del"
                onClick={(e) => {
                  e.stopPropagation()
                  removeElement(el.id)
                }}
              >
                ✕
              </button>
            </span>
          </li>
        )
      })}
    </ul>
  )
}
