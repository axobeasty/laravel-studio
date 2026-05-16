import { useEffect, useState } from 'react'
import type { SystemRequirements } from '../../electron/preload'
import { useSettingsStore } from '../store/settingsStore'
import { KeybindingsEditor } from '../components/settings/KeybindingsEditor'
import './SettingsView.css'

export function SettingsView() {
  const section = useSettingsStore((s) => s.settingsSection)
  const [req, setReq] = useState<SystemRequirements | null>(null)

  useEffect(() => {
    if (section === 'system') {
      window.laravelStudio?.system.checkRequirements().then(setReq)
    }
  }, [section])

  return (
    <div className="settings-view">
      <h2>Настройки LaravelStudio</h2>

      {section === 'system' && (
        <section className="card settings-section">
          <p className="section-title">Системные требования</p>
          <RequirementRow
            name="PHP"
            ok={req?.php.ok}
            detail={req?.php.version}
            help="https://windows.php.net/download/"
          />
          <RequirementRow
            name="Composer"
            ok={req?.composer.ok}
            detail={req?.composer.version}
            help="https://getcomposer.org/download/"
          />
          <p className="settings-note">
            PHP и Composer должны быть доступны в PATH системы, чтобы создавать проекты и
            запускать artisan из меню «Терминал».
          </p>
        </section>
      )}

      {section === 'keybindings' && <KeybindingsEditor />}

      {section === 'about' && (
        <section className="card settings-section">
          <p className="section-title">О приложении</p>
          <p className="settings-about">
            <strong>LaravelStudio</strong> — визуальная среда для создания Laravel-проектов без
            написания кода. Версия 0.1.0
          </p>
        </section>
      )}
    </div>
  )
}

function RequirementRow({
  name,
  ok,
  detail,
  help
}: {
  name: string
  ok?: boolean
  detail?: string
  help: string
}) {
  return (
    <div className="requirement-row">
      <span className={`req-status ${ok ? 'ok' : ok === false ? 'fail' : ''}`}>
        {ok === undefined ? '…' : ok ? '✓' : '✗'}
      </span>
      <div>
        <strong>{name}</strong>
        {detail && <code className="req-version">{detail}</code>}
        {!ok && ok !== undefined && (
          <a href={help} target="_blank" rel="noreferrer" className="req-link">
            Скачать
          </a>
        )}
      </div>
    </div>
  )
}
