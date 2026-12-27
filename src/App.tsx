import { useEffect } from 'react'
import { Sidebar } from './components/Sidebar'
import { CommandBar } from './components/CommandBar'
import { WebView } from './components/WebView'
import { useBrowserStore } from './store/browserStore'
import { useHotkeys } from 'react-hotkeys-hook'
import clsx from 'clsx'

function App() {
  const { 
    activeTabId, 
    isSplitView, 
    tabs, 
    spaces,
    activeSpaceId,
    createTab,
    closeTab,
    toggleCommandBar,
    toggleSplitView,
    setActiveTab,
    pinTab,
    unpinTab,
    createSpace
  } = useBrowserStore()

  // Global keyboard shortcuts
  useHotkeys('cmd+t', (e) => {
    e.preventDefault()
    toggleCommandBar()
  })

  useHotkeys('cmd+w', (e) => {
    e.preventDefault()
    if (activeTabId) {
      closeTab(activeTabId)
    }
  })

  useHotkeys('cmd+shift+\\', (e) => {
    e.preventDefault()
    toggleSplitView()
  })

  useHotkeys('cmd+1,cmd+2,cmd+3,cmd+4,cmd+5,cmd+6,cmd+7,cmd+8,cmd+9', (e, handler) => {
    e.preventDefault()
    const number = parseInt(handler.keys?.join('').slice(-1) || '1')
    const activeSpace = spaces[activeSpaceId]
    const spaceTabs = activeSpace?.tabs || []
    const targetTabId = spaceTabs[number - 1]
    if (targetTabId && tabs[targetTabId]) {
      setActiveTab(targetTabId)
    }
  })

  useHotkeys('cmd+r', (e) => {
    e.preventDefault()
    // Refresh current tab (simulated)
    console.log('Refreshing tab:', activeTabId)
  })

  // Electron menu integration
  useEffect(() => {
    if (typeof window !== 'undefined' && window.electronAPI) {
      const handleMenuAction = (action: string) => {
        switch (action) {
          case 'new-tab':
            createTab({
              title: 'New Tab',
              url: 'https://arc.net',
              isPinned: false,
              spaceId: activeSpaceId
            })
            break
          case 'close-tab':
            if (activeTabId) {
              closeTab(activeTabId)
            }
            break
          case 'new-space':
            createSpace('New Space', 'personal')
            break
          case 'toggle-split-view':
            toggleSplitView()
            break
          case 'pin-tab':
            if (activeTabId) {
              const tab = tabs[activeTabId]
              if (tab?.isPinned) {
                unpinTab(activeTabId)
              } else {
                pinTab(activeTabId)
              }
            }
            break
          case 'duplicate-tab':
            if (activeTabId) {
              const tab = tabs[activeTabId]
              if (tab) {
                createTab({
                  title: tab.title,
                  url: tab.url,
                  isPinned: false,
                  spaceId: activeSpaceId
                })
              }
            }
            break
          case 'next-tab':
            const activeSpace = spaces[activeSpaceId]
            const currentIndex = activeSpace?.tabs.indexOf(activeTabId || '') || 0
            const nextIndex = (currentIndex + 1) % (activeSpace?.tabs.length || 1)
            const nextTabId = activeSpace?.tabs[nextIndex]
            if (nextTabId) setActiveTab(nextTabId)
            break
          case 'previous-tab':
            const activeSpacePrev = spaces[activeSpaceId]
            const currentIndexPrev = activeSpacePrev?.tabs.indexOf(activeTabId || '') || 0
            const prevIndex = currentIndexPrev === 0 ? (activeSpacePrev?.tabs.length || 1) - 1 : currentIndexPrev - 1
            const prevTabId = activeSpacePrev?.tabs[prevIndex]
            if (prevTabId) setActiveTab(prevTabId)
            break
          case 'find-in-page':
            // Could trigger a find dialog in the future
            console.log('Find in page triggered')
            break
          case 'show-shortcuts':
            // Could show a shortcuts modal
            console.log('Show shortcuts triggered')
            break
          case 'show-about':
            // Could show an about dialog
            console.log('Show about triggered')
            break
          default:
            console.log('Unhandled menu action:', action)
        }
      }

      window.electronAPI.onMenuAction(handleMenuAction)

      return () => {
        window.electronAPI.removeMenuListeners()
      }
    }
  }, [activeTabId, activeSpaceId, tabs, spaces, createTab, closeTab, createSpace, toggleSplitView, pinTab, unpinTab, setActiveTab])

  // Initialize with a welcome tab
  useEffect(() => {
    if (Object.keys(tabs).length === 0) {
      createTab({
        title: 'Welcome to Arclton',
        url: 'https://arc.net',
        isPinned: false,
        spaceId: activeSpaceId
      })
    }
  }, [])

  // Get tabs for split view
  const activeSpace = spaces[activeSpaceId]
  const spaceTabs = activeSpace?.tabs.map(id => tabs[id]).filter(Boolean) || []
  const secondTab = spaceTabs.find(tab => tab.id !== activeTabId)
  
  // Get all tabs for caching (limit to prevent memory issues)
  const allTabs = Object.values(tabs)
  const recentTabs = allTabs
    .sort((a, b) => {
      const aTime = a.lastActive || a.createdAt
      const bTime = b.lastActive || b.createdAt
      return bTime.getTime() - aTime.getTime()
    })
    .slice(0, 10) // Only keep 10 most recent tabs cached

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      
      <div className="flex-1 flex relative">
        {/* Cached WebViews (all recent tabs rendered but hidden) */}
        <div className="absolute inset-0 pointer-events-none">
          {recentTabs.map(tab => (
            <div
              key={tab.id}
              className={clsx(
                "absolute inset-0",
                tab.id === activeTabId && !isSplitView ? "pointer-events-auto z-10" : "opacity-0 pointer-events-none",
                isSplitView && tab.id === activeTabId && "w-1/2 pointer-events-auto z-10",
                isSplitView && tab.id === secondTab?.id && "left-1/2 w-1/2 pointer-events-auto z-10"
              )}
            >
              <WebView 
                tabId={tab.id} 
                isActive={
                  tab.id === activeTabId || 
                  (isSplitView && tab.id === secondTab?.id)
                } 
              />
            </div>
          ))}
        </div>

        {/* Welcome screen when no active tab */}
        {!activeTabId && (
          <div className="flex items-center justify-center h-full w-full z-20 bg-arc-bg">
            <div className="text-center">
              <h1 className="text-3xl font-bold mb-4">Welcome to Arclton</h1>
              <p className="text-arc-text-secondary mb-6">
                An Arc Browser clone built with React & TypeScript
              </p>
              <div className="space-y-2 text-sm text-arc-text-secondary">
                <p>Press <kbd className="px-2 py-1 bg-arc-hover rounded">⌘T</kbd> to open Command Bar</p>
                <p>Click on favorites or create a new tab to get started</p>
              </div>
            </div>
          </div>
        )}
        
        {/* Split view divider */}
        {isSplitView && activeTabId && secondTab && (
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-arc-hover z-30 pointer-events-none" />
        )}
      </div>
      
      <CommandBar />
    </div>
  )
}

export default App
