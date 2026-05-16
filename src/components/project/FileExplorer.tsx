import { useCallback, useEffect, useState } from 'react'
import { join, basename, dirname } from '../../lib/path'
import { useAppStore, refreshFileTree } from '../../store/appStore'
import type { FileTreeNode } from '../../types/project'
import { FileTree } from './FileTree'
import { InputModal } from './InputModal'
import { TemplateModal } from './TemplateModal'
import './FileExplorer.css'

type ModalKind = 'newFile' | 'newFolder' | 'rename' | 'template' | null

export function FileExplorer() {
  const project = useAppStore((s) => s.project)!
  const fileTree = useAppStore((s) => s.fileTree)
  const selectedPath = useAppStore((s) => s.selectedPath)
  const setSelectedPath = useAppStore((s) => s.setSelectedPath)
  const appendOutput = useAppStore((s) => s.appendOutput)
  const setPanel = useAppStore((s) => s.setPanel)
  const explorerCommand = useAppStore((s) => s.explorerCommand)
  const clearExplorerCommand = useAppStore((s) => s.clearExplorerCommand)

  const [modal, setModal] = useState<ModalKind>(null)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; node: FileTreeNode } | null>(
    null
  )

  const root = project.rootPath
  const fs = window.laravelStudio?.project.fs

  const getTargetDir = useCallback((): string => {
    if (!selectedPath) return root
    const node = findNode(fileTree, selectedPath)
    if (node?.type === 'directory') return selectedPath
    return dirname(selectedPath) || root
  }, [selectedPath, fileTree, root])

  const logResult = (msg: string, ok: boolean) => {
    appendOutput(`\n[${new Date().toLocaleTimeString('ru-RU')}] ${ok ? '✓' : '✗'} ${msg}\n`)
    setPanel(true, 'output')
  }

  const handleCreateFile = async (name: string) => {
    setModal(null)
    const dir = getTargetDir()
    const filePath = join(dir, name)
    const result = await fs?.createFile({ filePath, content: '', projectRoot: root })
    if (result?.success) {
      logResult(`Создан файл: ${filePath}`, true)
      setSelectedPath(filePath)
      await refreshFileTree()
    } else {
      logResult(result?.error ?? 'Ошибка создания файла', false)
    }
  }

  const handleCreateFolder = async (name: string) => {
    setModal(null)
    const dir = join(getTargetDir(), name)
    const result = await fs?.createDirectory({ dirPath: dir, projectRoot: root })
    if (result?.success) {
      logResult(`Создана папка: ${dir}`, true)
      setSelectedPath(dir)
      await refreshFileTree()
    } else {
      logResult(result?.error ?? 'Ошибка создания папки', false)
    }
  }

  const handleRename = async (newName: string) => {
    if (!selectedPath) return
    setModal(null)
    const newPath = join(dirname(selectedPath), newName)
    const result = await fs?.rename({ oldPath: selectedPath, newPath, projectRoot: root })
    if (result?.success) {
      logResult(`Переименовано: ${newPath}`, true)
      setSelectedPath(newPath)
      await refreshFileTree()
    } else {
      logResult(result?.error ?? 'Ошибка переименования', false)
    }
  }

  const handleDelete = async () => {
    if (!selectedPath) return
    const name = selectedPath.split(/[/\\]/).pop()
    if (!confirm(`Удалить «${name}»?`)) return
    const result = await fs?.delete({ targetPath: selectedPath, projectRoot: root })
    if (result?.success) {
      logResult(`Удалено: ${selectedPath}`, true)
      setSelectedPath(null)
      await refreshFileTree()
    } else {
      logResult(result?.error ?? 'Ошибка удаления', false)
    }
  }

  const handleTemplate = async (templateId: string, className: string) => {
    setModal(null)
    const result = await fs?.createFromTemplate({
      projectRoot: root,
      templateId,
      className,
      targetDir: getTargetDir()
    })
    if (result?.success && result.path) {
      logResult(`Создан из шаблона: ${result.path}`, true)
      setSelectedPath(result.path)
      await refreshFileTree()
    } else {
      logResult(result?.error ?? 'Ошибка шаблона', false)
    }
  }

  useEffect(() => {
    const close = () => setContextMenu(null)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [])

  useEffect(() => {
    if (!explorerCommand) return
    const cmd = explorerCommand
    clearExplorerCommand()
    switch (cmd) {
      case 'newFile':
        setModal('newFile')
        break
      case 'newFolder':
        setModal('newFolder')
        break
      case 'rename':
        if (selectedPath) setModal('rename')
        break
      case 'template':
        setModal('template')
        break
      case 'delete':
        if (selectedPath) void handleDelete()
        break
      case 'refresh':
        void refreshFileTree()
        break
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one-shot menu command
  }, [explorerCommand])

  const selectedName = selectedPath?.split(/[/\\]/).pop() ?? ''

  return (
    <div className="file-explorer">
      <div className="file-explorer-toolbar">
        <button type="button" title="Новый файл" onClick={() => setModal('newFile')}>
          📄
        </button>
        <button type="button" title="Новая папка" onClick={() => setModal('newFolder')}>
          📁+
        </button>
        <button type="button" title="Шаблон Laravel" onClick={() => setModal('template')}>
          ⚡
        </button>
        <button
          type="button"
          title="Переименовать"
          disabled={!selectedPath}
          onClick={() => setModal('rename')}
        >
          ✎
        </button>
        <button type="button" title="Удалить" disabled={!selectedPath} onClick={handleDelete}>
          🗑
        </button>
        <span className="toolbar-spacer" />
        <button type="button" title="Обновить" onClick={() => refreshFileTree()}>
          ↻
        </button>
      </div>

      {fileTree.length > 0 ? (
        <FileTree
          nodes={fileTree}
          onContextMenu={(e, node) => {
            e.preventDefault()
            setSelectedPath(node.path)
            setContextMenu({ x: e.clientX, y: e.clientY, node })
          }}
        />
      ) : (
        <p className="sidebar-hint">Загрузка…</p>
      )}

      {contextMenu && (
        <ul
          className="context-menu"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={(e) => e.stopPropagation()}
        >
          <li>
            <button type="button" onClick={() => { setModal('newFile'); setContextMenu(null) }}>
              Новый файл
            </button>
          </li>
          <li>
            <button type="button" onClick={() => { setModal('newFolder'); setContextMenu(null) }}>
              Новая папка
            </button>
          </li>
          <li>
            <button type="button" onClick={() => { setModal('template'); setContextMenu(null) }}>
              Шаблон Laravel…
            </button>
          </li>
          <li className="sep" />
          <li>
            <button
              type="button"
              onClick={() => {
                setModal('rename')
                setContextMenu(null)
              }}
            >
              Переименовать
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                handleDelete()
                setContextMenu(null)
              }}
            >
              Удалить
            </button>
          </li>
          <li className="sep" />
          <li>
            <button
              type="button"
              onClick={() => {
                window.laravelStudio?.project.revealFile(contextMenu.node.path)
                setContextMenu(null)
              }}
            >
              Показать в проводнике
            </button>
          </li>
        </ul>
      )}

      {modal === 'newFile' && (
        <InputModal
          title="Новый файл"
          label="Имя файла"
          placeholder="example.php"
          onConfirm={handleCreateFile}
          onCancel={() => setModal(null)}
        />
      )}
      {modal === 'newFolder' && (
        <InputModal
          title="Новая папка"
          label="Имя папки"
          placeholder="Services"
          onConfirm={handleCreateFolder}
          onCancel={() => setModal(null)}
        />
      )}
      {modal === 'rename' && selectedPath && (
        <InputModal
          title="Переименовать"
          label="Новое имя"
          defaultValue={selectedName}
          confirmLabel="Сохранить"
          onConfirm={handleRename}
          onCancel={() => setModal(null)}
        />
      )}
      {modal === 'template' && (
        <TemplateModal
          targetLabel={getTargetDir().replace(root, '').replace(/^[/\\]/, '') || '/'}
          onConfirm={handleTemplate}
          onCancel={() => setModal(null)}
        />
      )}
    </div>
  )
}

function findNode(nodes: FileTreeNode[], path: string): FileTreeNode | null {
  for (const n of nodes) {
    if (n.path === path) return n
    if (n.children) {
      const found = findNode(n.children, path)
      if (found) return found
    }
  }
  return null
}
