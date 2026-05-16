import { useDesignerStore } from '../../store/designerStore'
import { getElementDefinition } from '../../lib/elementRegistry'
import type { PropFieldSchema } from '../../types/designer'
import './PropertiesPanel.css'

export function PropertiesPanel() {
  const elements = useDesignerStore((s) => s.elements)
  const selectedId = useDesignerStore((s) => s.selectedId)
  const updateElement = useDesignerStore((s) => s.updateElement)
  const duplicateElement = useDesignerStore((s) => s.duplicateElement)
  const removeElement = useDesignerStore((s) => s.removeElement)

  const selected = elements.find((e) => e.id === selectedId)
  const def = selected ? getElementDefinition(selected.type) : null

  if (!selected || !def) {
    return (
      <aside className="properties-panel">
        <p className="section-title">Свойства</p>
        <p className="properties-empty">Выберите элемент на холсте или в списке слоёв</p>
      </aside>
    )
  }

  return (
    <aside className="properties-panel">
      <div className="properties-header">
        <p className="section-title">
          {def.icon} {def.label}
        </p>
        <div className="properties-actions">
          <button type="button" title="Дублировать" onClick={() => duplicateElement(selected.id)}>
            ⧉
          </button>
          <button
            type="button"
            title="Удалить"
            className="danger"
            onClick={() => removeElement(selected.id)}
          >
            ✕
          </button>
        </div>
      </div>

      {def.propSchema.map((field) => (
        <PropField
          key={field.key}
          field={field}
          value={selected.props[field.key] ?? ''}
          onChange={(v) => updateElement(selected.id, { [field.key]: v })}
        />
      ))}
    </aside>
  )
}

function PropField({
  field,
  value,
  onChange
}: {
  field: PropFieldSchema
  value: string
  onChange: (v: string) => void
}) {
  const id = `prop-${field.key}`

  if (field.type === 'textarea') {
    return (
      <div className="form-row">
        <label htmlFor={id}>{field.label}</label>
        <textarea id={id} value={value} rows={4} onChange={(e) => onChange(e.target.value)} />
      </div>
    )
  }

  if (field.type === 'select' && field.options) {
    return (
      <div className="form-row">
        <label htmlFor={id}>{field.label}</label>
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
          {field.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>
    )
  }

  if (field.type === 'color') {
    return (
      <div className="form-row form-row-color">
        <label htmlFor={id}>{field.label}</label>
        <input id={id} type="color" value={value || '#000000'} onChange={(e) => onChange(e.target.value)} />
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    )
  }

  return (
    <div className="form-row">
      <label htmlFor={id}>{field.label}</label>
      <input
        id={id}
        type={field.type === 'number' ? 'number' : 'text'}
        value={value}
        placeholder={field.placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
