import { useEffect, useState } from 'react'
import type { LaravelTemplateInfo } from '../../types/filesystem'
import './TemplateModal.css'

interface TemplateModalProps {
  targetLabel: string
  onConfirm: (templateId: string, className: string) => void
  onCancel: () => void
}

export function TemplateModal({ targetLabel, onConfirm, onCancel }: TemplateModalProps) {
  const [templates, setTemplates] = useState<LaravelTemplateInfo[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [className, setClassName] = useState('')
  const [filter, setFilter] = useState('')

  useEffect(() => {
    window.laravelStudio?.project.fs.getTemplates().then((list) => {
      setTemplates(list)
      if (list.length) setSelectedId(list[0].id)
    })
  }, [])

  const filtered = templates.filter(
    (t) =>
      t.label.toLowerCase().includes(filter.toLowerCase()) ||
      t.category.toLowerCase().includes(filter.toLowerCase())
  )

  const grouped = filtered.reduce<Record<string, LaravelTemplateInfo[]>>((acc, t) => {
    if (!acc[t.category]) acc[t.category] = []
    acc[t.category].push(t)
    return acc
  }, {})

  const selected = templates.find((t) => t.id === selectedId)

  return (
    <div className="modal-overlay" onClick={onCancel} role="presentation">
      <div className="modal-card template-modal" onClick={(e) => e.stopPropagation()} role="dialog">
        <h3>Шаблон Laravel</h3>
        <p className="template-target">Папка: {targetLabel}</p>
        <input
          className="template-filter"
          placeholder="Поиск шаблона…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
        <div className="template-body">
          <div className="template-list">
            {Object.entries(grouped).map(([category, items]) => (
              <div key={category} className="template-group">
                <p className="template-category">{category}</p>
                {items.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`template-item ${selectedId === t.id ? 'active' : ''}`}
                    onClick={() => setSelectedId(t.id)}
                  >
                    <span>{t.icon}</span>
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
          {selected?.requiresClassName && (
            <div className="template-form">
              <label>Имя класса (PascalCase)</label>
              <input
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="Product"
                autoFocus
              />
              <p className="template-hint">Пример: Product → ProductController, products</p>
            </div>
          )}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Отмена
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!selectedId || (selected?.requiresClassName && !className.trim())}
            onClick={() => selectedId && onConfirm(selectedId, className.trim())}
          >
            Создать файл
          </button>
        </div>
      </div>
    </div>
  )
}
