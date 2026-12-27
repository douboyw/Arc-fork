import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, 
  Globe, 
  Clock, 
  Star,
  ArrowRight,
  Hash,
  Command
} from 'lucide-react'
import { useBrowserStore } from '../store/browserStore'
import { useHotkeys } from 'react-hotkeys-hook'
import clsx from 'clsx'

interface SearchResult {
  id: string
  type: 'url' | 'tab' | 'history' | 'bookmark' | 'command'
  title: string
  subtitle?: string
  icon: React.ReactNode
  action: () => void
}

export function CommandBar() {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  
  const { 
    isCommandBarOpen, 
    toggleCommandBar, 
    tabs, 
    createTab,
    activeSpaceId,
    setActiveTab,
    favorites,
    toggleSplitView
  } = useBrowserStore()

  // Keyboard shortcuts
  useHotkeys('cmd+t', (e) => {
    e.preventDefault()
    toggleCommandBar()
  })

  useHotkeys('esc', () => {
    if (isCommandBarOpen) {
      toggleCommandBar()
    }
  }, { enableOnFormTags: true })

  useEffect(() => {
    if (isCommandBarOpen) {
      inputRef.current?.focus()
      setQuery('')
      setSelectedIndex(0)
    }
  }, [isCommandBarOpen])

  const getSearchResults = (): SearchResult[] => {
    const results: SearchResult[] = []
    
    // URL detection
    const isURL = /^(https?:\/\/|www\.)/.test(query) || /\.[a-z]{2,}$/.test(query)
    
    if (isURL) {
      results.push({
        id: 'navigate',
        type: 'url',
        title: query.startsWith('http') ? query : `https://${query}`,
        subtitle: 'Navigate to URL',
        icon: <Globe size={16} />,
        action: () => {
          const url = query.startsWith('http') ? query : `https://${query}`
          createTab({
            title: new URL(url).hostname,
            url,
            isPinned: false,
            spaceId: activeSpaceId
          })
          toggleCommandBar()
        }
      })
    } else if (query) {
      // Google search
      results.push({
        id: 'search',
        type: 'url',
        title: `Search "${query}" on Google`,
        icon: <Search size={16} />,
        action: () => {
          createTab({
            title: `Google: ${query}`,
            url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
            isPinned: false,
            spaceId: activeSpaceId
          })
          toggleCommandBar()
        }
      })
    }
    
    // Open tabs
    Object.values(tabs).forEach(tab => {
      if (!query || tab.title.toLowerCase().includes(query.toLowerCase()) || 
          tab.url.toLowerCase().includes(query.toLowerCase())) {
        results.push({
          id: tab.id,
          type: 'tab',
          title: tab.title,
          subtitle: tab.url,
          icon: <Hash size={16} />,
          action: () => {
            setActiveTab(tab.id)
            toggleCommandBar()
          }
        })
      }
    })
    
    // Favorites
    favorites.forEach((favorite, index) => {
      const domain = new URL(favorite.url).hostname.replace('www.', '')
      if (!query || favorite.title.toLowerCase().includes(query.toLowerCase()) || 
          domain.toLowerCase().includes(query.toLowerCase())) {
        results.push({
          id: `fav-${index}`,
          type: 'bookmark',
          title: favorite.title,
          subtitle: favorite.url,
          icon: <Star size={16} />,
          action: () => {
            createTab({
              title: favorite.title,
              url: favorite.url,
              isPinned: false,
              spaceId: activeSpaceId
            })
            toggleCommandBar()
          }
        })
      }
    })
    
    // Commands
    const commands = [
      {
        id: 'split-view',
        title: 'Toggle Split View',
        subtitle: 'View two tabs side by side',
        match: ['split', 'view', 'side'],
        action: () => {
          toggleSplitView()
          toggleCommandBar()
        }
      }
    ]
    
    commands.forEach(cmd => {
      if (!query || cmd.match.some(m => m.includes(query.toLowerCase()))) {
        results.push({
          id: cmd.id,
          type: 'command',
          title: cmd.title,
          subtitle: cmd.subtitle,
          icon: <Command size={16} />,
          action: cmd.action
        })
      }
    })
    
    return results.slice(0, 8)
  }

  const results = getSearchResults()

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[selectedIndex]) {
        results[selectedIndex].action()
      }
    }
  }

  return (
    <AnimatePresence>
      {isCommandBarOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleCommandBar}
            className="fixed inset-0 bg-black/50 z-40"
          />
          
          {/* Command Bar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.15 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 w-full max-w-2xl z-50"
          >
            <div className="bg-arc-sidebar rounded-2xl shadow-2xl overflow-hidden">
              {/* Input */}
              <div className="flex items-center gap-3 p-4 border-b border-arc-hover">
                <Search size={20} className="text-arc-text-secondary" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search tabs, bookmarks, or enter URL..."
                  className="flex-1 bg-transparent outline-none text-lg placeholder:text-arc-text-secondary"
                />
                <div className="flex items-center gap-2 text-xs text-arc-text-secondary">
                  <Clock size={14} />
                  <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <kbd className="px-2 py-1 text-xs bg-arc-hover rounded">ESC</kbd>
              </div>
              
              {/* Results */}
              {results.length > 0 && (
                <div className="p-2 max-h-96 overflow-y-auto">
                  {results.map((result, index) => (
                    <motion.button
                      key={result.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.02 }}
                      onClick={result.action}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={clsx(
                        'w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left',
                        selectedIndex === index ? 'bg-arc-hover' : 'hover:bg-arc-hover/50'
                      )}
                    >
                      <div className="text-arc-text-secondary">{result.icon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{result.title}</div>
                        {result.subtitle && (
                          <div className="text-xs text-arc-text-secondary truncate">
                            {result.subtitle}
                          </div>
                        )}
                      </div>
                      {selectedIndex === index && (
                        <ArrowRight size={16} className="text-arc-text-secondary shrink-0" />
                      )}
                    </motion.button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
