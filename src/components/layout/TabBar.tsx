import { useRef, useEffect } from 'react'
import { useTabsStore } from '../../store/tabsStore'
import './TabBar.css'

export function TabBar() {
  const tabs = useTabsStore((s) => s.tabs)
  const activeTabId = useTabsStore((s) => s.activeTabId)
  const setActiveTab = useTabsStore((s) => s.setActiveTab)
  const closeTab = useTabsStore((s) => s.closeTab)
  const scrollRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
  }, [activeTabId])

  const onClose = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    closeTab(id)
  }

  const onMiddleClick = (e: React.MouseEvent, id: string, closable: boolean) => {
    if (e.button === 1 && closable) {
      e.preventDefault()
      closeTab(id)
    }
  }

  return (
    <div className="tab-bar" role="tablist">
      <div className="tab-bar-scroll" ref={scrollRef}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId
          return (
            <button
              key={tab.id}
              ref={isActive ? activeRef : undefined}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`tab ${isActive ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
              onMouseUp={(e) => onMiddleClick(e, tab.id, tab.closable)}
              title={tab.title}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.title}</span>
              {tab.closable && (
                <span
                  className="tab-close"
                  role="button"
                  tabIndex={-1}
                  aria-label={`Закрыть ${tab.title}`}
                  onClick={(e) => onClose(e, tab.id)}
                >
                  ✕
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
