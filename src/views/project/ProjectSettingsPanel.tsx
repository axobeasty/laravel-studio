import { useEffect, useState } from 'react'
import { useAppStore } from '../../store/appStore'
import type { StudioProjectFile } from '../../types/project'
import './ProjectPanels.css'

export function ProjectSettingsPanel() {
  const project = useAppStore((s) => s.project)!
  const updateProjectMeta = useAppStore((s) => s.updateProjectMeta)
  const appendOutput = useAppStore((s) => s.appendOutput)
  const setPanel = useAppStore((s) => s.setPanel)

  const [meta, setMeta] = useState<StudioProjectFile>({ ...project.meta })
  const [envVars, setEnvVars] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setMeta({ ...project.meta })
    window.laravelStudio?.project.readEnv(project.rootPath).then((data) => {
      if (data) setEnvVars(data.vars)
    })
  }, [project.rootPath, project.meta])

  const setEnv = (key: string, value: string) => {
    setEnvVars((v) => ({ ...v, [key]: value }))
  }

  const save = async () => {
    setSaving(true)
    try {
      await window.laravelStudio?.project.writeEnv(project.rootPath, envVars)
      const updated = await window.laravelStudio?.project.saveMeta(project.filePath, meta)
      if (updated) {
        updateProjectMeta(updated.meta)
        appendOutput(`[${new Date().toLocaleTimeString('ru-RU')}] ✓ Настройки проекта сохранены\n`)
        setPanel(true, 'output')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="project-panel project-settings">
      <header className="project-panel-header">
        <h2>Настройки проекта</h2>
        <p>Изменения сохраняются в .env и файл {project.meta.name}.laravelstudio</p>
      </header>

      <section className="card project-section">
        <p className="section-title">Основное</p>
        <div className="form-row">
          <label>Имя приложения (APP_NAME)</label>
          <input
            value={envVars.APP_NAME ?? meta.appName ?? ''}
            onChange={(e) => {
              setEnv('APP_NAME', e.target.value)
              setMeta((m) => ({ ...m, appName: e.target.value }))
            }}
          />
        </div>
        <div className="form-row">
          <label>URL сайта (APP_URL)</label>
          <input
            value={envVars.APP_URL ?? meta.appUrl ?? 'http://localhost'}
            onChange={(e) => {
              setEnv('APP_URL', e.target.value)
              setMeta((m) => ({ ...m, appUrl: e.target.value }))
            }}
          />
        </div>
        <div className="form-row">
          <label>Режим отладки (APP_DEBUG)</label>
          <select
            value={envVars.APP_DEBUG ?? 'true'}
            onChange={(e) => setEnv('APP_DEBUG', e.target.value)}
          >
            <option value="true">Включён</option>
            <option value="false">Выключен</option>
          </select>
        </div>
        <div className="form-row">
          <label>Окружение (APP_ENV)</label>
          <select value={envVars.APP_ENV ?? 'local'} onChange={(e) => setEnv('APP_ENV', e.target.value)}>
            <option value="local">local</option>
            <option value="production">production</option>
            <option value="staging">staging</option>
          </select>
        </div>
      </section>

      <section className="card project-section">
        <p className="section-title">База данных</p>
        <div className="form-row">
          <label>Тип (DB_CONNECTION)</label>
          <select
            value={envVars.DB_CONNECTION ?? meta.database ?? 'sqlite'}
            onChange={(e) => {
              setEnv('DB_CONNECTION', e.target.value)
              setMeta((m) => ({ ...m, database: e.target.value }))
            }}
          >
            <option value="sqlite">SQLite</option>
            <option value="mysql">MySQL</option>
            <option value="pgsql">PostgreSQL</option>
            <option value="sqlsrv">SQL Server</option>
          </select>
        </div>
        <div className="form-row">
          <label>Хост (DB_HOST)</label>
          <input value={envVars.DB_HOST ?? '127.0.0.1'} onChange={(e) => setEnv('DB_HOST', e.target.value)} />
        </div>
        <div className="form-row">
          <label>Порт (DB_PORT)</label>
          <input value={envVars.DB_PORT ?? '3306'} onChange={(e) => setEnv('DB_PORT', e.target.value)} />
        </div>
        <div className="form-row">
          <label>База (DB_DATABASE)</label>
          <input
            value={envVars.DB_DATABASE ?? 'laravel'}
            onChange={(e) => setEnv('DB_DATABASE', e.target.value)}
          />
        </div>
        <div className="form-row">
          <label>Пользователь (DB_USERNAME)</label>
          <input value={envVars.DB_USERNAME ?? 'root'} onChange={(e) => setEnv('DB_USERNAME', e.target.value)} />
        </div>
        <div className="form-row">
          <label>Пароль (DB_PASSWORD)</label>
          <input
            type="password"
            value={envVars.DB_PASSWORD ?? ''}
            onChange={(e) => setEnv('DB_PASSWORD', e.target.value)}
          />
        </div>
      </section>

      <section className="card project-section">
        <p className="section-title">Почта</p>
        <div className="form-row">
          <label>MAIL_MAILER</label>
          <select
            value={envVars.MAIL_MAILER ?? 'log'}
            onChange={(e) => setEnv('MAIL_MAILER', e.target.value)}
          >
            <option value="log">log (в лог)</option>
            <option value="smtp">smtp</option>
          </select>
        </div>
        <div className="form-row">
          <label>MAIL_FROM_ADDRESS</label>
          <input
            value={envVars.MAIL_FROM_ADDRESS ?? 'hello@example.com'}
            onChange={(e) => setEnv('MAIL_FROM_ADDRESS', e.target.value)}
          />
        </div>
      </section>

      <footer className="project-settings-footer">
        <button type="button" className="btn btn-primary" disabled={saving} onClick={save}>
          {saving ? 'Сохранение…' : 'Сохранить настройки'}
        </button>
      </footer>
    </div>
  )
}
