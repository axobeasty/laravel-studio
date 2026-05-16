import { useState } from 'react'
import { ELEMENT_DEFINITIONS, getCategoryLabel } from '../../lib/elementRegistry'
import type { ElementDefinition } from '../../types/designer'
import { useDesignerStore } from '../../store/designerStore'
import { LayersPanel } from './LayersPanel'
import './ComponentPalette.css'

const categories = ['layout', 'content', 'media', 'forms', 'navigation'] as const

export function ComponentPalette() {
  const [tab, setTab] = useState<'elements' | 'layers'>('elements')
  const addElement = useDesignerStore((s) => s.addElement)

  const byCategory = categories.map((cat) => ({
    cat,
    label: getCategoryLabel(cat),
    items: ELEMENT_DEFINITIONS.filter((d) => d.category === cat)
  }))

  return (
    <aside className="component-palette">
      <div className="palette-tabs">
        <button
          type="button"
          className={tab === 'elements' ? 'active' : ''}
          onClick={() => setTab('elements')}
        >
          Элементы
        </button>
        <button
          type="button"
          className={tab === 'layers' ? 'active' : ''}
          onClick={() => setTab('layers')}
        >
          Слои
        </button>
      </div>

      {tab === 'elements' ? (
        <div className="palette-scroll">
          {byCategory.map(({ cat, label, items }) =>
            items.length > 0 ? (
              <div key={cat} className="palette-group">
                <p className="palette-group-title">{label}</p>
                <div className="palette-grid">
                  {items.map((item) => (
                    <PaletteButton key={item.type} item={item} onAdd={addElement} />
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>
      ) : (
        <div className="palette-scroll">
          <LayersPanel />
        </div>
      )}
    </aside>
  )
}

function PaletteButton({
  item,
  onAdd
}: {
  item: ElementDefinition
  onAdd: (type: ElementDefinition['type'], props: Record<string, string>) => void
}) {
  return (
    <button
      type="button"
      className="palette-item"
      onClick={() => onAdd(item.type, { ...item.defaultProps })}
      title={item.label}
    >
      <span className="palette-icon">{item.icon}</span>
      <span className="palette-label">{item.label}</span>
    </button>
  )
}
