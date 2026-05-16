import { useEffect, useState } from 'react'
import { useAppStore } from '../../store/appStore'
import './StatusBar.css'

export function StatusBar() {
  const project = useAppStore((s) => s.project)
  const [phpOk, setPhpOk] = useState<boolean | null>(null)
  const [composerOk, setComposerOk] = useState<boolean | null>(null)

  useEffect(() => {
    window.laravelStudio?.system.checkRequirements().then((r) => {
      setPhpOk(r.php.ok)
      setComposerOk(r.composer.ok)
    })
  }, [])

  return (
    <footer className="statusbar">
      <span className="status-item">
        {project ? `📂 ${project.rootPath}` : 'Нет открытого проекта'}
      </span>
      <span className="status-spacer" />
      <span className={`status-item ${phpOk ? 'ok' : phpOk === false ? 'err' : ''}`}>
        PHP {phpOk === null ? '…' : phpOk ? '✓' : '✗'}
      </span>
      <span className={`status-item ${composerOk ? 'ok' : composerOk === false ? 'err' : ''}`}>
        Composer {composerOk === null ? '…' : composerOk ? '✓' : '✗'}
      </span>
      <span className="status-item">LaravelStudio v0.1</span>
    </footer>
  )
}
