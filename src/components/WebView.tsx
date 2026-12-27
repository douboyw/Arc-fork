import { motion } from 'framer-motion'
import { useBrowserStore } from '../store/browserStore'
import { RefreshCw, ChevronLeft, ChevronRight, Home, Share, MoreHorizontal, Star } from 'lucide-react'
import clsx from 'clsx'
import React, { useRef, useEffect, useCallback } from 'react'

interface WebViewProps {
  tabId: string
  isActive: boolean
}

export function WebView({ tabId, isActive }: WebViewProps) {
  const { 
    tabs, 
    updateTab, 
    cacheTab, 
    uncacheTab, 
    updateTabCache,
    tabCache,
    addFavorite,
    removeFavorite,
    isFavorite
  } = useBrowserStore()
  const tab = tabs[tabId]
  const webviewRef = useRef<HTMLWebViewElement>(null)
  const [canGoBack, setCanGoBack] = React.useState(tab?.cachedState?.canGoBack || false)
  const [canGoForward, setCanGoForward] = React.useState(tab?.cachedState?.canGoForward || false)
  const [isLoading, setIsLoading] = React.useState(false)
  const [currentUrl, setCurrentUrl] = React.useState(tab?.url || '')

  if (!tab) return null

  const handleNavigation = useCallback((url: string) => {
    // Only update store; React's src prop will trigger a single navigation
    setCurrentUrl(url)
    updateTab(tabId, { url })
  }, [tabId, updateTab])

  const handleToggleFavorite = useCallback(() => {
    if (!tab) return
    
    if (isFavorite(tab.url)) {
      removeFavorite(tab.url)
    } else {
      const favicon = tab.favicon || `${new URL(tab.url).origin}/favicon.ico`
      addFavorite({
        url: tab.url,
        title: tab.title,
        favicon,
        tags: []
      })
    }
  }, [tab, isFavorite, addFavorite, removeFavorite])

  useEffect(() => {
    const webview = webviewRef.current
    if (!webview) return

    const handleLoadStart = () => setIsLoading(true)

    const handleLoadStop = () => {
      setIsLoading(false)
      const back = webview.canGoBack()
      const forward = webview.canGoForward()
      setCanGoBack(back)
      setCanGoForward(forward)
      updateTabCache(tabId, { canGoBack: back, canGoForward: forward })
    }

    const handleDidNavigate = (event: any) => {
      const url = event.url
      setCurrentUrl(url)
      try {
        const hostname = new URL(url).hostname
        updateTab(tabId, { url, title: hostname })
      } catch {
        updateTab(tabId, { url })
      }
    }

    const handlePageTitleUpdated = (event: any) => {
      updateTab(tabId, { title: event.title })
    }

    const handlePageFaviconUpdated = (event: any) => {
      updateTab(tabId, { favicon: event.favicons[0] })
    }

    webview.addEventListener('did-start-loading', handleLoadStart)
    webview.addEventListener('did-stop-loading', handleLoadStop)
    webview.addEventListener('did-navigate', handleDidNavigate)
    webview.addEventListener('did-navigate-in-page', handleDidNavigate)
    webview.addEventListener('page-title-updated', handlePageTitleUpdated)
    webview.addEventListener('page-favicon-updated', handlePageFaviconUpdated)
    
    cacheTab(tabId, webview)

    return () => {
      webview.removeEventListener('did-start-loading', handleLoadStart)
      webview.removeEventListener('did-stop-loading', handleLoadStop)
      webview.removeEventListener('did-navigate', handleDidNavigate)
      webview.removeEventListener('did-navigate-in-page', handleDidNavigate)
      webview.removeEventListener('page-title-updated', handlePageTitleUpdated)
      webview.removeEventListener('page-favicon-updated', handlePageFaviconUpdated)
    }
  }, [tabId, updateTab, cacheTab, updateTabCache])

  useEffect(() => {
    setCurrentUrl(tab?.url || '')
  }, [tab?.url])

  // Load URL when tab becomes active or URL changes (single source of truth)
  useEffect(() => {
    const webview = webviewRef.current
    if (!isActive || !webview || !tab?.url) return
    const timer = setTimeout(() => {
      try {
        if (webview.getURL() !== tab.url) {
          webview.loadURL(tab.url).catch(() => {})
        }
      } catch {}
    }, 150)
    return () => clearTimeout(timer)
  }, [isActive, tab?.url])

  useEffect(() => {
    return () => {
      if (!isActive) {
        setTimeout(() => {
          const cachedTab = tabCache[tabId]
          if (cachedTab && !tabs[tabId]) {
            uncacheTab(tabId)
          }
        }, 5000)
      }
    }
  }, [isActive, tabId, tabCache, tabs, uncacheTab])

  const handleGoBack = () => webviewRef.current?.goBack()
  const handleGoForward = () => webviewRef.current?.goForward()
  const handleRefresh = () => webviewRef.current?.reload()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isActive ? 1 : 0.3 }}
      className={clsx(
        'flex flex-col h-full bg-arc-bg',
        !isActive && 'pointer-events-none'
      )}
    >
      {/* URL Bar */}
      <div className="flex items-center gap-2 px-4 py-2 bg-arc-sidebar border-b border-arc-hover">
        <button 
          onClick={handleGoBack}
          disabled={!canGoBack}
          className={clsx(
            "p-1.5 rounded-md transition-colors",
            canGoBack ? "hover:bg-arc-hover" : "opacity-50 cursor-not-allowed"
          )}
        >
          <ChevronLeft size={16} />
        </button>
        <button 
          onClick={handleGoForward}
          disabled={!canGoForward}
          className={clsx(
            "p-1.5 rounded-md transition-colors",
            canGoForward ? "hover:bg-arc-hover" : "opacity-50 cursor-not-allowed"
          )}
        >
          <ChevronRight size={16} />
        </button>
        <button 
          onClick={handleRefresh}
          className="p-1.5 hover:bg-arc-hover rounded-md transition-colors"
        >
          <RefreshCw size={16} className={clsx(isLoading && "animate-spin")} />
        </button>
        
        <div className="flex-1 flex items-center gap-2 px-3 py-1.5 bg-arc-hover rounded-md">
          <div className={clsx(
            "w-4 h-4 rounded-full",
            isLoading ? "bg-arc-accent animate-pulse" : "bg-green-500"
          )} />
          <input
            type="text"
            value={currentUrl}
            onChange={(e) => setCurrentUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const newUrl = e.currentTarget.value
                if (newUrl && newUrl !== tab.url) {
                  try {
                    const url = newUrl.startsWith('http') ? newUrl : `https://${newUrl}`
                    new URL(url)
                    handleNavigation(url)
                  } catch {
                    handleNavigation(`https://www.google.com/search?q=${encodeURIComponent(newUrl)}`)
                  }
                }
              }
            }}
            className="flex-1 bg-transparent outline-none text-sm"
            placeholder="Enter URL or search..."
          />
        </div>
        
        <button 
          onClick={handleToggleFavorite}
          className={clsx(
            "p-1.5 rounded-md transition-colors",
            isFavorite(tab.url) 
              ? "text-yellow-500 bg-yellow-500/10 hover:bg-yellow-500/20" 
              : "hover:bg-arc-hover"
          )}
          title={isFavorite(tab.url) ? "Remove from favorites" : "Add to favorites"}
        >
          <Star size={16} className={clsx(isFavorite(tab.url) && "fill-current")} />
        </button>
        <button className="p-1.5 hover:bg-arc-hover rounded-md transition-colors">
          <Home size={16} />
        </button>
        <button className="p-1.5 hover:bg-arc-hover rounded-md transition-colors">
          <Share size={16} />
        </button>
        <button className="p-1.5 hover:bg-arc-hover rounded-md transition-colors">
          <MoreHorizontal size={16} />
        </button>
      </div>

      {/* Web Content */}
      <div className="flex-1 relative min-h-0">
        <webview
          ref={webviewRef}
          src={isActive ? tab.url : undefined}
          className={clsx(
            "w-full h-full transition-opacity",
            isActive ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
          allowpopups="true"
          webpreferences="contextIsolation=yes, nodeIntegration=no"
          style={{
            display: 'flex',
            width: '100%',
            height: '100%',
            position: isActive ? 'relative' : 'absolute',
            top: 0,
            left: 0,
            zIndex: isActive ? 1 : 0
          }}
        />
      </div>
    </motion.div>
  )
}
