import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Plus, 
  Search, 
  Settings, 
  Sparkles,
  ChevronDown,
  X,
  Pin,
  Globe
} from 'lucide-react'
import { useBrowserStore, SpaceType } from '../store/browserStore'
import clsx from 'clsx'

export function Sidebar() {
  const [hoveredTab, setHoveredTab] = useState<string | null>(null)
  const [showSpaceDropdown, setShowSpaceDropdown] = useState(false)
  const {
    tabs,
    spaces,
    activeTabId,
    activeSpaceId,
    favorites,
    setActiveTab,
    setActiveSpace,
    closeTab,
    pinTab,
    unpinTab,
    toggleCommandBar,
    createTab
  } = useBrowserStore()

  const activeSpace = spaces[activeSpaceId]
  const spaceTabs = activeSpace.tabs
    .map(tabId => tabs[tabId])
    .filter(Boolean)
    .sort((a, b) => {
      // Pinned tabs first
      if (a.isPinned && !b.isPinned) return -1
      if (!a.isPinned && b.isPinned) return 1
      return 0
    })

  const getSpaceColor = (type: SpaceType) => {
    const colors = {
      personal: 'bg-arc-space-personal',
      work: 'bg-arc-space-work',
      research: 'bg-arc-space-research',
      shopping: 'bg-arc-space-shopping'
    }
    return colors[type]
  }

  const handleNewTab = () => {
    createTab({
      title: 'New Tab',
      url: 'https://arc.net',
      isPinned: false,
      spaceId: activeSpaceId
    })
  }

  return (
    <div className="w-[280px] bg-arc-sidebar flex flex-col h-full pt-9">
      {/* Command Bar Trigger */}
      <button
        onClick={toggleCommandBar}
        className="m-3 p-2 bg-arc-hover rounded-lg flex items-center gap-2 hover:bg-arc-active transition-colors"
      >
        <Search size={16} />
        <span className="text-sm text-arc-text-secondary">Search or enter URL...</span>
      </button>

      {/* Favorites */}
      <div className="px-3 mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-arc-text-secondary uppercase tracking-wide">Favorites</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {favorites.slice(0, 8).map((favorite) => {
            const domain = new URL(favorite.url).hostname.replace('www.', '')
            const letter = domain[0].toUpperCase()
            
            return (
              <motion.button
                key={favorite.url}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="aspect-square bg-arc-hover rounded-lg flex items-center justify-center hover:bg-arc-active transition-colors relative group"
                onClick={() => createTab({
                  title: favorite.title,
                  url: favorite.url,
                  isPinned: false,
                  spaceId: activeSpaceId
                })}
                title={favorite.title}
              >
                {favorite.favicon ? (
                  <img 
                    src={favorite.favicon} 
                    alt={favorite.title}
                    className="w-4 h-4"
                    onError={(e) => {
                      // Fallback to letter if favicon fails to load
                      const target = e.currentTarget as HTMLImageElement
                      target.style.display = 'none'
                      const nextElement = target.nextElementSibling as HTMLElement
                      if (nextElement) {
                        nextElement.style.display = 'block'
                      }
                    }}
                  />
                ) : (
                  <span className="text-sm font-medium">{letter}</span>
                )}
                <span className="text-sm font-medium hidden">{letter}</span>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Spaces */}
      <div className="px-3 mb-3">
        <div className="flex items-center justify-between mb-2">
          <button 
            onClick={() => setShowSpaceDropdown(!showSpaceDropdown)}
            className="flex items-center gap-1 text-xs text-arc-text-secondary uppercase tracking-wide hover:text-arc-text"
          >
            <span>Spaces</span>
            <ChevronDown 
              size={12} 
              className={clsx(
                'transition-transform',
                showSpaceDropdown && 'rotate-180'
              )} 
            />
          </button>
          <button className="text-arc-text-secondary hover:text-arc-text">
            <Plus size={14} />
          </button>
        </div>
        
        {showSpaceDropdown && (
          <div className="mb-2 space-y-1">
            {Object.values(spaces).map((space) => (
              <button
                key={space.id}
                onClick={() => {
                  setActiveSpace(space.id)
                  setShowSpaceDropdown(false)
                }}
                className={clsx(
                  'w-full flex items-center gap-2 py-2 px-3 rounded-md transition-all text-left',
                  'hover:bg-arc-hover',
                  activeSpaceId === space.id && 'bg-arc-hover'
                )}
              >
                <div className={clsx('w-2 h-2 rounded-full', getSpaceColor(space.type))} />
                <span className="text-xs">{space.icon}</span>
                <span className="text-sm">{space.name}</span>
              </button>
            ))}
          </div>
        )}
        
        <div className="flex gap-1">
          {Object.values(spaces).map((space) => (
            <button
              key={space.id}
              onClick={() => setActiveSpace(space.id)}
              className={clsx(
                'flex-1 py-2 px-3 rounded-md transition-all',
                'hover:bg-arc-hover',
                activeSpaceId === space.id && 'bg-arc-hover'
              )}
            >
              <div className="flex items-center justify-center gap-1">
                <div className={clsx('w-2 h-2 rounded-full', getSpaceColor(space.type))} />
                <span className="text-xs">{space.icon}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-arc-text-secondary uppercase tracking-wide">
            {activeSpace.name} Tabs
          </span>
          <button 
            onClick={handleNewTab}
            className="text-arc-text-secondary hover:text-arc-text"
          >
            <Plus size={14} />
          </button>
        </div>
        
        <div className="space-y-1">
          {spaceTabs.map((tab) => (
            <motion.div
              key={tab.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onMouseEnter={() => setHoveredTab(tab.id)}
              onMouseLeave={() => setHoveredTab(null)}
              className={clsx(
                'group relative rounded-lg transition-all cursor-pointer',
                'hover:bg-arc-hover',
                activeTabId === tab.id && 'bg-arc-hover'
              )}
              onClick={() => setActiveTab(tab.id)}
            >
              <div className="flex items-center gap-2 p-2">
                {tab.isPinned ? (
                  <Pin size={12} className="text-arc-accent shrink-0" />
                ) : (
                  <Globe size={12} className="text-arc-text-secondary shrink-0" />
                )}
                <span className="text-sm truncate flex-1">{tab.title}</span>
                {hoveredTab === tab.id && (
                  <div className="flex items-center gap-1">
                    {!tab.isPinned ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          pinTab(tab.id)
                        }}
                        className="p-1 hover:bg-arc-active rounded"
                        title="Pin tab"
                      >
                        <Pin size={12} />
                      </button>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          unpinTab(tab.id)
                        }}
                        className="p-1 hover:bg-arc-active rounded text-arc-accent"
                        title="Unpin tab"
                      >
                        <Pin size={12} />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        closeTab(tab.id)
                      }}
                      className="p-1 hover:bg-arc-active rounded"
                      title="Close tab"
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="p-3 border-t border-arc-hover">
        <div className="flex items-center justify-between">
          <button className="p-2 hover:bg-arc-hover rounded-lg transition-colors">
            <Sparkles size={18} className="text-arc-boost" />
          </button>
          <button className="p-2 hover:bg-arc-hover rounded-lg transition-colors">
            <Settings size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
