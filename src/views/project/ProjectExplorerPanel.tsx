import { useAppStore } from '../../store/appStore'
import { refreshFileTree } from '../../store/appStore'
import './ProjectPanels.css'

export function ProjectExplorerPanel() {
  const project = useAppStore((s) => s.project)!
  const selectedPath = useAppStore((s) => s.selectedPath)

  return (
    <div className="project-panel project-explorer-detail">
      <header className="project-panel-header">
        <h2>Проводник</h2>
        <p>Структура проекта отображается в боковой панели слева</p>
      </header>

      {selectedPath ? (
        <section className="card project-section">
          <p className="section-title">Выбранный элемент</p>
          <code className="selected-file-path">{selectedPath}</code>
          <div className="explorer-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => window.laravelStudio?.project.revealFile(selectedPath)}
            >
              Показать в проводнике
            </button>
          </div>
        </section>
      ) : (
        <p className="explorer-hint">Выберите файл или папку в дереве слева. ПКМ — контекстное меню.</p>
      )}

      <section className="card project-section">
        <p className="section-title">Корень проекта</p>
        <code className="selected-file-path">{project.rootPath}</code>
        <button type="button" className="btn btn-secondary" onClick={() => refreshFileTree()}>
          Обновить дерево
        </button>
      </section>
    </div>
  )
}
