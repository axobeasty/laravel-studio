import { useState } from 'react'
import type { FileTreeNode } from '../../types/project'
import { useAppStore } from '../../store/appStore'
import './FileTree.css'

interface FileTreeProps {
  nodes: FileTreeNode[]
  depth?: number
  onContextMenu?: (e: React.MouseEvent, node: FileTreeNode) => void
}

export function FileTree({ nodes, depth = 0, onContextMenu }: FileTreeProps) {
  return (
    <ul className="file-tree" style={{ paddingLeft: depth ? 12 : 0 }}>
      {nodes.map((node) => (
        <FileTreeItem key={node.path} node={node} depth={depth} onContextMenu={onContextMenu} />
      ))}
    </ul>
  )
}

function FileTreeItem({
  node,
  depth,
  onContextMenu
}: {
  node: FileTreeNode
  depth: number
  onContextMenu?: (e: React.MouseEvent, node: FileTreeNode) => void
}) {
  const [expanded, setExpanded] = useState(depth < 2)
  const selectedPath = useAppStore((s) => s.selectedPath)
  const setSelectedPath = useAppStore((s) => s.setSelectedPath)
  const isDir = node.type === 'directory'
  const hasChildren = isDir && node.children && node.children.length > 0
  const isSelected = selectedPath === node.path
  return (
    <li className="file-tree-item">
      <button
        type="button"
        className={`file-tree-row ${isSelected ? 'selected' : ''}`}
        onClick={(e) => {
          e.stopPropagation()
          setSelectedPath(node.path)
          if (isDir) setExpanded((ex) => !ex)
        }}
        onDoubleClick={(e) => {
          e.stopPropagation()
          if (!isDir) window.laravelStudio?.project.revealFile(node.path)
          else setExpanded(true)
        }}
        onContextMenu={(e) => {
          e.stopPropagation()
          setSelectedPath(node.path)
          onContextMenu?.(e, node)
        }}
        title={node.path}
      >
        {isDir && (
          <span className="file-tree-chevron">{expanded ? '▼' : '▶'}</span>
        )}
        {!isDir && <span className="file-tree-chevron file-tree-spacer" />}
        <span className="file-tree-icon">{isDir ? (expanded ? '📂' : '📁') : getFileIcon(node.name)}</span>
        <span className="file-tree-name">{node.name}</span>
      </button>
      {isDir && expanded && (
        <ul className="file-tree-children">
          {node.children && node.children.length > 0 ? (
            <FileTree nodes={node.children} depth={depth + 1} onContextMenu={onContextMenu} />
          ) : (
            <li className="file-tree-empty">пусто</li>
          )}
        </ul>
      )}
    </li>
  )
}

function getFileIcon(name: string): string {
  if (name.endsWith('.php')) return '🐘'
  if (name.endsWith('.blade.php')) return '📄'
  if (name.endsWith('.json')) return '{}'
  if (name === '.env' || name.startsWith('.env')) return '⚙'
  if (name.endsWith('.css')) return '🎨'
  if (name.endsWith('.js') || name.endsWith('.ts')) return '📜'
  if (name.endsWith('.md')) return '📖'
  return '📄'
}
