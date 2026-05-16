import { useCallback, useEffect } from 'react'
import { useAppStore } from '../store/appStore'
import { useDesignerStore } from '../store/designerStore'
import { ComponentPalette } from '../components/designer/ComponentPalette'
import { DesignCanvas } from '../components/designer/DesignCanvas'
import { PropertiesPanel } from '../components/designer/PropertiesPanel'
import { buildBladeDocument } from '../lib/bladeExport'
import './PageDesignerView.css'

interface PageDesignerViewProps {
  embedded?: boolean
}

export function PageDesignerView({ embedded }: PageDesignerViewProps) {
  const project = useAppStore((s) => s.project)
  const appendOutput = useAppStore((s) => s.appendOutput)
  const setPanel = useAppStore((s) => s.setPanel)

  const pageName = useDesignerStore((s) => s.pageName)
  const pageTitle = useDesignerStore((s) => s.pageTitle)
  const layout = useDesignerStore((s) => s.layout)
  const useTailwindCdn = useDesignerStore((s) => s.useTailwindCdn)
  const elements = useDesignerStore((s) => s.elements)
  const savedPages = useDesignerStore((s) => s.savedPages)
  const previewMode = useDesignerStore((s) => s.previewMode)
  const setPageName = useDesignerStore((s) => s.setPageName)
  const setPageTitle = useDesignerStore((s) => s.setPageTitle)
  const setLayout = useDesignerStore((s) => s.setLayout)
  const setUseTailwindCdn = useDesignerStore((s) => s.setUseTailwindCdn)
  const setPreviewMode = useDesignerStore((s) => s.setPreviewMode)
  const clearCanvas = useDesignerStore((s) => s.clearCanvas)
  const undo = useDesignerStore((s) => s.undo)
  const redo = useDesignerStore((s) => s.redo)
  const canUndo = useDesignerStore((s) => s.canUndo)
  const canRedo = useDesignerStore((s) => s.canRedo)
  const loadFromFile = useDesignerStore((s) => s.loadFromFile)
  const getPagePayload = useDesignerStore((s) => s.getPagePayload)
  const setSavedPages = useDesignerStore((s) => s.setSavedPages)

  const projectPath = project?.rootPath ?? null
  const api = window.laravelStudio?.designer

  const refreshPageList = useCallback(async () => {
    if (!projectPath || !api) return
    const list = await api.listPages(projectPath)
    setSavedPages(list)
  }, [projectPath, api, setSavedPages])

  useEffect(() => {
    void refreshPageList()
  }, [refreshPageList])

  const savePage = async () => {
    if (!projectPath || !api) {
      appendOutput('⚠ Сначала откройте проект Laravel.\n')
      setPanel(true, 'output')
      return
    }
    const payload = getPagePayload()
    const path = await api.savePage({ projectPath, page: payload })
    if (path) {
      appendOutput(`✓ Макет сохранён: ${path}\n`)
      setPanel(true, 'output')
      await refreshPageList()
    }
  }

  const loadPage = async (name: string) => {
    if (!projectPath || !api) return
    const data = await api.loadPage({ projectPath, pageName: name })
    if (data) {
      loadFromFile(data)
      appendOutput(`✓ Загружен макет: ${name}\n`)
      setPanel(true, 'output')
    }
  }

  const exportBlade = async () => {
    if (!projectPath || !api) {
      appendOutput('⚠ Сначала откройте проект Laravel.\n')
      setPanel(true, 'output')
      return
    }
    const safeName = pageName.replace(/[^a-z0-9-_]/gi, '-').toLowerCase() || 'page'
    const blade = buildBladeDocument(elements, {
      pageTitle,
      layout: layout.trim() || null,
      useTailwindCdn
    })
    const path = await api.exportBlade({
      projectPath,
      pageName: safeName,
      html: blade
    })
    if (path) {
      appendOutput(`✓ Blade сохранён: ${path}\n`)
      setPanel(true, 'output')
    }
  }

  return (
    <div className={`designer-view ${embedded ? 'designer-view-embedded' : ''}`}>
      <header className="designer-toolbar">
        <div className="toolbar-group">
          <label className="toolbar-label">Страница</label>
          <input
            value={pageName}
            onChange={(e) => setPageName(e.target.value)}
            placeholder="home"
            className="toolbar-input-sm"
          />
        </div>
        <div className="toolbar-group">
          <label className="toolbar-label">Заголовок</label>
          <input
            value={pageTitle}
            onChange={(e) => setPageTitle(e.target.value)}
            placeholder="Главная"
            className="toolbar-input"
          />
        </div>
        <div className="toolbar-group">
          <label className="toolbar-label">Layout</label>
          <input
            value={layout}
            onChange={(e) => setLayout(e.target.value)}
            placeholder="layouts.app"
            className="toolbar-input"
            title="Пусто = автономная HTML-страница"
          />
        </div>
        <label className="toolbar-check">
          <input
            type="checkbox"
            checked={useTailwindCdn}
            onChange={(e) => setUseTailwindCdn(e.target.checked)}
          />
          Tailwind CDN
        </label>

        {savedPages.length > 0 && (
          <select
            className="toolbar-select"
            value=""
            onChange={(e) => {
              if (e.target.value) void loadPage(e.target.value)
              e.target.value = ''
            }}
          >
            <option value="">Загрузить…</option>
            {savedPages.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        )}

        <span className="toolbar-spacer" />

        <button type="button" className="btn btn-secondary btn-sm" onClick={undo} disabled={!canUndo()} title="Ctrl+Z">
          ↶
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={redo} disabled={!canRedo()} title="Ctrl+Y">
          ↷
        </button>
        <button
          type="button"
          className={`btn btn-secondary btn-sm ${previewMode ? 'active' : ''}`}
          onClick={() => setPreviewMode(!previewMode)}
        >
          {previewMode ? 'Редактор' : 'Просмотр'}
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={savePage} disabled={!projectPath}>
          Сохранить
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={clearCanvas}>
          Очистить
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={exportBlade}
          disabled={elements.length === 0 || !projectPath}
        >
          Экспорт Blade
        </button>
      </header>
      <div className="designer-workspace">
        <ComponentPalette />
        <DesignCanvas />
        <PropertiesPanel />
      </div>
    </div>
  )
}
