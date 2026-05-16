import type { ShortcutId } from '../types/keybindings'
import { SHORTCUT_DEFINITIONS } from '../types/keybindings'

const DISPLAY_KEY: Record<string, string> = {
  ' ': 'Space',
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  BracketLeft: '[',
  BracketRight: ']',
  Backslash: '\\',
  Semicolon: ';',
  Quote: "'",
  Comma: ',',
  Period: '.',
  Slash: '/'
}

const PARSE_KEY: Record<string, string> = {
  Del: 'Delete',
  Esc: 'Escape',
  Return: 'Enter',
  Ins: 'Insert',
  '`': 'Backquote'
}

interface ParsedShortcut {
  ctrl: boolean
  alt: boolean
  shift: boolean
  meta: boolean
  key: string
}

export function parseShortcut(shortcut: string): ParsedShortcut | null {
  const trimmed = shortcut.trim()
  if (!trimmed) return null

  const parts = trimmed.split('+').map((p) => p.trim())
  const keyPart = parts[parts.length - 1]
  const mods = parts.slice(0, -1).map((m) => m.toLowerCase())

  let key = PARSE_KEY[keyPart] ?? keyPart
  if (key === '`') key = 'Backquote'
  else if (key.length === 1) key = key.toUpperCase()

  return {
    ctrl: mods.includes('ctrl'),
    alt: mods.includes('alt'),
    shift: mods.includes('shift'),
    meta: mods.includes('meta') || mods.includes('cmd'),
    key
  }
}

function normalizeEventKey(key: string): string {
  if (key === ' ') return 'Space'
  if (key.length === 1) return key.toUpperCase()
  return PARSE_KEY[key] ?? key
}

export function matchKeyEvent(e: KeyboardEvent, shortcut: string): boolean {
  const parsed = parseShortcut(shortcut)
  if (!parsed) return false

  const ctrl = e.ctrlKey || e.metaKey
  const alt = e.altKey
  const shift = e.shiftKey

  if (parsed.ctrl !== ctrl) return false
  if (parsed.alt !== alt) return false
  if (parsed.shift !== shift) return false
  if (parsed.meta && !e.metaKey) return false

  const eventKey = normalizeEventKey(e.key)
  const wantKey = normalizeEventKey(parsed.key)

  return eventKey === wantKey
}

export function eventToShortcut(e: KeyboardEvent): string | null {
  if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return null

  const parts: string[] = []
  if (e.ctrlKey || e.metaKey) parts.push('Ctrl')
  if (e.altKey) parts.push('Alt')
  if (e.shiftKey) parts.push('Shift')

  let key = normalizeEventKey(e.key)
  if (key === 'Delete') key = 'Del'
  if (key === 'Escape') key = 'Esc'
  if (key === 'Backquote') key = '`'

  parts.push(key.length === 1 ? key.toUpperCase() : key)
  return parts.join('+')
}

export function formatShortcutDisplay(shortcut: string): string {
  return shortcut
    .split('+')
    .map((part) => {
      const p = part.trim()
      if (p === 'Ctrl' || p === 'Alt' || p === 'Shift' || p === 'Meta') return p
      return DISPLAY_KEY[p] ?? p
    })
    .join('+')
}

export function findShortcutConflict(
  keybindings: Record<ShortcutId, string>,
  id: ShortcutId,
  shortcut: string
): ShortcutId | null {
  const normalized = shortcut.trim().toLowerCase()
  if (!normalized) return null

  for (const def of SHORTCUT_DEFINITIONS) {
    if (def.id === id) continue
    if (keybindings[def.id]?.trim().toLowerCase() === normalized) {
      return def.id
    }
  }
  return null
}

export function getShortcutLabel(id: ShortcutId, keybindings: Record<ShortcutId, string>): string {
  return formatShortcutDisplay(keybindings[id] ?? '')
}
