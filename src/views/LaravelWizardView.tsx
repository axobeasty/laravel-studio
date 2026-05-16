import { useState } from 'react'
import { useAppStore } from '../store/appStore'
import { loadProject } from '../store/appStore'
import './LaravelWizardView.css'

type WizardStep = 1 | 2 | 3 | 4

interface WizardForm {
  projectName: string
  projectPath: string
  laravelVersion: string
  database: string
  auth: boolean
  api: boolean
  breeze: boolean
  jetstream: boolean
  redis: boolean
  queue: boolean
  mail: boolean
  testing: boolean
}

const initialForm: WizardForm = {
  projectName: 'my-laravel-app',
  projectPath: '',
  laravelVersion: '11.*',
  database: 'sqlite',
  auth: true,
  api: false,
  breeze: true,
  jetstream: false,
  redis: false,
  queue: false,
  mail: true,
  testing: true
}

export function LaravelWizardView() {
  const [step, setStep] = useState<WizardStep>(1)
  const [form, setForm] = useState<WizardForm>(initialForm)
  const [creating, setCreating] = useState(false)
  const appendOutput = useAppStore((s) => s.appendOutput)
  const clearOutput = useAppStore((s) => s.clearOutput)
  const setPanel = useAppStore((s) => s.setPanel)

  const update = <K extends keyof WizardForm>(key: K, value: WizardForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
  }

  const pickFolder = async () => {
    const path = await window.laravelStudio?.dialog.pickFolder()
    if (path) update('projectPath', path)
  }

  const createProject = async () => {
    if (!form.projectPath || !form.projectName) return
    const api = window.laravelStudio?.laravel
    if (!api) return

    setCreating(true)
    clearOutput()
    setPanel(true, 'output')

    const unsubscribe = api.onProjectLog((line) => appendOutput(line))

    try {
      const result = await api.createProject({
        projectPath: form.projectPath,
        projectName: form.projectName,
        laravelVersion: form.laravelVersion,
        database: form.database,
        auth: form.auth,
        api: form.api,
        breeze: form.breeze,
        jetstream: form.jetstream,
        redis: form.redis,
        queue: form.queue,
        mail: form.mail,
        testing: form.testing
      })

      if (result?.success && result.path) {
        appendOutput(`\n✅ Проект успешно создан! Открываем…\n`)
        await loadProject({
          projectRoot: result.path,
          projectFile: result.projectFile
        })
      } else if (result && !result.success) {
        appendOutput(`\n❌ ${result.error ?? 'Создание проекта прервано'}\n`)
      }
    } finally {
      unsubscribe()
      setCreating(false)
    }
  }

  return (
    <div className="wizard-view">
      <header className="wizard-header">
        <h2>Мастер создания Laravel-проекта</h2>
        <p>Отметьте нужные опции — LaravelStudio выполнит команды за вас.</p>
      </header>

      <div className="wizard-steps-indicator">
        {[1, 2, 3, 4].map((n) => (
          <button
            key={n}
            type="button"
            className={`wizard-step-dot ${step === n ? 'active' : step > n ? 'done' : ''}`}
            onClick={() => setStep(n as WizardStep)}
          >
            {n}
          </button>
        ))}
      </div>

      <div className="wizard-body card">
        {step === 1 && (
          <>
            <p className="section-title">Шаг 1 — Основные параметры</p>
            <div className="form-row">
              <label htmlFor="projectName">Имя проекта</label>
              <input
                id="projectName"
                value={form.projectName}
                onChange={(e) => update('projectName', e.target.value.replace(/[^a-z0-9-_]/gi, '-').toLowerCase())}
                placeholder="my-shop"
              />
            </div>
            <div className="form-row">
              <label>Папка для сохранения</label>
              <div className="path-picker">
                <input value={form.projectPath} readOnly placeholder="Выберите папку..." />
                <button type="button" className="btn btn-secondary" onClick={pickFolder}>
                  Обзор…
                </button>
              </div>
            </div>
            <div className="form-row">
              <label htmlFor="laravelVersion">Версия Laravel</label>
              <select
                id="laravelVersion"
                value={form.laravelVersion}
                onChange={(e) => update('laravelVersion', e.target.value)}
              >
                <option value="11.*">Laravel 11 (рекомендуется)</option>
                <option value="10.*">Laravel 10</option>
              </select>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <p className="section-title">Шаг 2 — База данных</p>
            <div className="form-row">
              <label htmlFor="database">Тип базы данных</label>
              <select
                id="database"
                value={form.database}
                onChange={(e) => update('database', e.target.value)}
              >
                <option value="sqlite">SQLite (проще всего для начала)</option>
                <option value="mysql">MySQL / MariaDB</option>
                <option value="pgsql">PostgreSQL</option>
                <option value="sqlsrv">SQL Server</option>
              </select>
            </div>
            <p className="wizard-hint">
              После создания проекта настройки БД можно изменить в файле <code>.env</code>.
            </p>
          </>
        )}

        {step === 3 && (
          <>
            <p className="section-title">Шаг 3 — Модули и возможности</p>
            <OptionCheck
              checked={form.auth}
              onChange={(v) => update('auth', v)}
              title="Регистрация и вход пользователей"
              desc="Система аккаунтов для сайта (логин, регистрация, восстановление пароля)."
            />
            <OptionCheck
              checked={form.breeze}
              onChange={(v) => {
                update('breeze', v)
                if (v) update('jetstream', false)
              }}
              title="Laravel Breeze"
              desc="Готовые страницы входа на Blade + Tailwind (лёгкий старт)."
              disabled={!form.auth}
            />
            <OptionCheck
              checked={form.jetstream}
              onChange={(v) => {
                update('jetstream', v)
                if (v) update('breeze', false)
              }}
              title="Laravel Jetstream"
              desc="Расширенная авторизация с профилем, 2FA (Livewire или Inertia)."
              disabled={!form.auth}
            />
            <OptionCheck
              checked={form.api}
              onChange={(v) => update('api', v)}
              title="REST API"
              desc="Маршруты API и Sanctum для мобильных приложений."
            />
            <OptionCheck
              checked={form.redis}
              onChange={(v) => update('redis', v)}
              title="Redis"
              desc="Кэш и сессии через Redis."
            />
            <OptionCheck
              checked={form.queue}
              onChange={(v) => update('queue', v)}
              title="Очереди задач"
              desc="Фоновая обработка писем и тяжёлых операций."
            />
            <OptionCheck
              checked={form.mail}
              onChange={(v) => update('mail', v)}
              title="Почта"
              desc="Настройка отправки email-уведомлений."
            />
            <OptionCheck
              checked={form.testing}
              onChange={(v) => update('testing', v)}
              title="Тестирование"
              desc="PHPUnit / Pest для проверки кода."
            />
          </>
        )}

        {step === 4 && (
          <>
            <p className="section-title">Шаг 4 — Подтверждение</p>
            <dl className="wizard-summary">
              <dt>Имя проекта</dt>
              <dd>{form.projectName}</dd>
              <dt>Папка</dt>
              <dd>{form.projectPath || '—'}</dd>
              <dt>Laravel</dt>
              <dd>{form.laravelVersion}</dd>
              <dt>База данных</dt>
              <dd>{form.database}</dd>
              <dt>Модули</dt>
              <dd>
                {[
                  form.auth && 'Auth',
                  form.breeze && 'Breeze',
                  form.jetstream && 'Jetstream',
                  form.api && 'API',
                  form.redis && 'Redis',
                  form.queue && 'Queue'
                ]
                  .filter(Boolean)
                  .join(', ') || 'Базовый набор'}
              </dd>
            </dl>
            <p className="wizard-hint warning">
              Создание проекта может занять несколько минут. Убедитесь, что PHP и Composer установлены (см. строку состояния внизу).
            </p>
          </>
        )}
      </div>

      <footer className="wizard-footer">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={step === 1}
          onClick={() => setStep((s) => (s - 1) as WizardStep)}
        >
          Назад
        </button>
        {step < 4 ? (
          <button
            type="button"
            className="btn btn-primary"
            disabled={step === 1 && (!form.projectName || !form.projectPath)}
            onClick={() => setStep((s) => (s + 1) as WizardStep)}
          >
            Далее
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            disabled={creating || !form.projectPath}
            onClick={createProject}
          >
            {creating ? 'Создание…' : 'Создать проект'}
          </button>
        )}
      </footer>
    </div>
  )
}

function OptionCheck({
  checked,
  onChange,
  title,
  desc,
  disabled
}: {
  checked: boolean
  onChange: (v: boolean) => void
  title: string
  desc: string
  disabled?: boolean
}) {
  return (
    <label className={`checkbox-row ${disabled ? 'disabled' : ''}`}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div className="label-block">
        <strong>{title}</strong>
        <span>{desc}</span>
      </div>
    </label>
  )
}
