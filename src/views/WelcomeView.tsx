import { loadProject } from '../store/appStore'
import { openGlobalTab } from '../store/tabsStore'
import './WelcomeView.css'

export function WelcomeView() {
  const openProjectFile = async () => {
    const info = await window.laravelStudio?.project.openDialog()
    if (info) await loadProject({ projectFile: info.filePath, projectRoot: info.rootPath })
  }

  const openProjectFolder = async () => {
    const info = await window.laravelStudio?.project.openFolderDialog()
    if (info) await loadProject({ projectRoot: info.rootPath, projectFile: info.filePath })
  }

  return (
    <div className="welcome-view">
      <div className="welcome-hero">
        <h1>LaravelStudio</h1>
        <p className="welcome-tagline">
          Создавайте Laravel-проекты и страницы без программирования — только галочки, кнопки и визуальный конструктор.
        </p>
      </div>
      <div className="welcome-actions">
        <button type="button" className="welcome-card" onClick={() => openGlobalTab('wizard')}>
          <span className="welcome-card-icon">⚡</span>
          <strong>Новый проект Laravel</strong>
          <span>Мастер с пошаговыми настройками: БД, авторизация, API и др.</span>
        </button>
        <button type="button" className="welcome-card" onClick={openProjectFolder}>
          <span className="welcome-card-icon">📂</span>
          <strong>Открыть папку проекта</strong>
          <span>Например: C:\projects\my-app — файл .laravelstudio создастся автоматически.</span>
        </button>
        <button type="button" className="welcome-card" onClick={openProjectFile}>
          <span className="welcome-card-icon">📄</span>
          <strong>Открыть файл .laravelstudio</strong>
          <span>Двойной клик по файлу в проводнике Windows тоже открывает проект.</span>
        </button>
        <button type="button" className="welcome-card" onClick={() => openGlobalTab('projects')}>
          <span className="welcome-card-icon">📁</span>
          <strong>Недавние проекты</strong>
          <span>Список последних открытых проектов.</span>
        </button>
      </div>
      <p className="welcome-footer">
        Интерфейс вдохновлён Visual Studio · Требуется PHP и Composer в PATH
      </p>
    </div>
  )
}
