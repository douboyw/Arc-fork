import { create } from 'zustand'
import { browserStorage } from './storage'

export type SpaceType = 'personal' | 'work' | 'research' | 'shopping'

export interface Tab {
  id: string
  title: string
  url: string
  favicon?: string
  isPinned: boolean
  spaceId: string
  createdAt: Date
  lastActive?: Date
  cachedState?: {
    canGoBack?: boolean
    canGoForward?: boolean
    scrollPosition?: { x: number; y: number }
  }
}

export interface Space {
  id: string
  name: string
  type: SpaceType
  icon: string
  tabs: string[] // Tab IDs
}

export interface FavoriteItem {
  url: string
  title: string
  favicon?: string
  addedAt: Date
  tags?: string[]
}

export interface Boost {
  id: string
  url: string
  name: string
  customCSS?: string
  customJS?: string
}

interface BrowserState {
  // Tabs
  tabs: Record<string, Tab>
  activeTabId: string | null
  
  // Spaces
  spaces: Record<string, Space>
  activeSpaceId: string
  
  // UI State
  sidebarWidth: number
  isCommandBarOpen: boolean
  isSplitView: boolean
  
  // Favorites
  favorites: FavoriteItem[]
  
  // Tab caching
  tabCache: Record<string, {
    webviewRef?: HTMLWebViewElement
    isRendered: boolean
    lastAccessed: Date
  }>
  
  // Boosts
  boosts: Record<string, Boost>
  
  // Actions
  createTab: (tab: Omit<Tab, 'id' | 'createdAt'>) => string
  closeTab: (tabId: string) => void
  setActiveTab: (tabId: string) => void
  updateTab: (tabId: string, updates: Partial<Omit<Tab, 'id' | 'createdAt'>>) => void
  pinTab: (tabId: string) => void
  unpinTab: (tabId: string) => void
  
  createSpace: (name: string, type: SpaceType) => void
  deleteSpace: (spaceId: string) => void
  setActiveSpace: (spaceId: string) => void
  moveTabToSpace: (tabId: string, spaceId: string) => void
  
  toggleCommandBar: () => void
  toggleSplitView: () => void
  setSidebarWidth: (width: number) => void
  
  addFavorite: (favorite: Omit<FavoriteItem, 'addedAt'>) => void
  removeFavorite: (url: string) => void
  isFavorite: (url: string) => boolean
  
  // Tab caching actions
  cacheTab: (tabId: string, webviewRef: HTMLWebViewElement) => void
  uncacheTab: (tabId: string) => void
  updateTabCache: (tabId: string, updates: Partial<Tab['cachedState']>) => void
  clearOldCache: () => void
  
  createBoost: (boost: Omit<Boost, 'id'>) => void
  deleteBoost: (boostId: string) => void
  
  // Storage actions
  saveToStorage: () => void
  loadFromStorage: () => void
  clearStorage: () => void
}

export const useBrowserStore = create<BrowserState>((set, get) => {
  // Load initial state from storage
  const storedState = browserStorage.loadState()
  
  // Helper function to save state after changes
  const saveAfterUpdate = () => {
    setTimeout(() => {
      const state = get()
      browserStorage.saveState({
        favorites: state.favorites,
        tabs: state.tabs,
        spaces: state.spaces,
        activeSpaceId: state.activeSpaceId,
        activeTabId: state.activeTabId,
        boosts: state.boosts,
        sidebarWidth: state.sidebarWidth
      })
    }, 0)
  }
  
  return {
    // Initial state (merged with stored state)
    tabs: storedState.tabs || {},
    activeTabId: storedState.activeTabId || null,
    
    spaces: storedState.spaces || {
      'space-personal': {
        id: 'space-personal',
        name: 'Personal',
        type: 'personal',
        icon: '🏠',
        tabs: []
      },
      'space-work': {
        id: 'space-work',
        name: 'Work',
        type: 'work',
        icon: '💼',
        tabs: []
      },
      'space-research': {
        id: 'space-research',
        name: 'Research',
        type: 'research',
        icon: '🔬',
        tabs: []
      },
      'space-shopping': {
        id: 'space-shopping',
        name: 'Shopping',
        type: 'shopping',
        icon: '🛍️',
        tabs: []
      }
    },
    
    activeSpaceId: storedState.activeSpaceId || 'space-personal',
    
    sidebarWidth: storedState.sidebarWidth || 280,
    isCommandBarOpen: false,
    isSplitView: false,
    
    favorites: storedState.favorites || [
      { 
        url: 'https://github.com', 
        title: 'GitHub', 
        favicon: 'https://github.com/favicon.ico',
        addedAt: new Date(),
        tags: ['development', 'code']
      },
      { 
        url: 'https://twitter.com', 
        title: 'Twitter', 
        favicon: 'https://twitter.com/favicon.ico',
        addedAt: new Date(),
        tags: ['social']
      },
      { 
        url: 'https://youtube.com', 
        title: 'YouTube', 
        favicon: 'https://youtube.com/favicon.ico',
        addedAt: new Date(),
        tags: ['video', 'entertainment']
      },
      { 
        url: 'https://notion.so', 
        title: 'Notion', 
        favicon: 'https://notion.so/favicon.ico',
        addedAt: new Date(),
        tags: ['productivity', 'notes']
      }
    ],
    
    tabCache: {},
    
    boosts: storedState.boosts || {},
  
    // Actions
    createTab: (tabData) => {
      const id = `tab-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      const tab: Tab = {
        ...tabData,
        id,
        createdAt: new Date()
      }
      
      set((state) => ({
        tabs: { ...state.tabs, [id]: tab },
        activeTabId: id,
        spaces: {
          ...state.spaces,
          [tab.spaceId]: {
            ...state.spaces[tab.spaceId],
            tabs: [...state.spaces[tab.spaceId].tabs, id]
          }
        }
      }));
      
      saveAfterUpdate()
      return id
    },
    
    closeTab: (tabId) => {
      const state = get()
      const tab = state.tabs[tabId]
      if (!tab) return
      
      const space = state.spaces[tab.spaceId]
      const tabIndex = space.tabs.indexOf(tabId)
      const newTabs = space.tabs.filter(id => id !== tabId)
      
      let newActiveTabId = state.activeTabId
      if (state.activeTabId === tabId) {
        if (newTabs.length > 0) {
          // Select the next tab or the previous one if it was the last
          newActiveTabId = newTabs[Math.min(tabIndex, newTabs.length - 1)]
        } else {
          newActiveTabId = null
        }
      }
      
      const { [tabId]: _, ...remainingTabs } = state.tabs
      
      set({
        tabs: remainingTabs,
        activeTabId: newActiveTabId,
        spaces: {
          ...state.spaces,
          [tab.spaceId]: {
            ...space,
            tabs: newTabs
          }
        }
      })
      
      saveAfterUpdate()
    },
    
    setActiveTab: (tabId) => set((state) => {
      // Update last active time for the tab
      const tab = state.tabs[tabId]
      if (tab) {
        return {
          activeTabId: tabId,
          tabs: {
            ...state.tabs,
            [tabId]: { ...tab, lastActive: new Date() }
          }
        }
      }
      return { activeTabId: tabId }
    }),

    updateTab: (tabId, updates) => set((state) => ({
      tabs: {
        ...state.tabs,
        [tabId]: { ...state.tabs[tabId], ...updates }
      }
    })),

    pinTab: (tabId) => set((state) => ({
      tabs: {
        ...state.tabs,
        [tabId]: { ...state.tabs[tabId], isPinned: true }
      }
    })),
    
    unpinTab: (tabId) => set((state) => ({
      tabs: {
        ...state.tabs,
        [tabId]: { ...state.tabs[tabId], isPinned: false }
      }
    })),
    
    createSpace: (name, type) => {
      const id = `space-${Date.now()}`
      set((state) => ({
        spaces: {
          ...state.spaces,
          [id]: {
            id,
            name,
            type,
            icon: '📁',
            tabs: []
          }
        }
      }))
    },
    
    deleteSpace: (spaceId) => {
      // Don't allow deleting default spaces
      if (['space-personal', 'space-work', 'space-research', 'space-shopping'].includes(spaceId)) {
        return
      }
      
      set((state) => {
        const { [spaceId]: _, ...remainingSpaces } = state.spaces
        return { spaces: remainingSpaces }
      })
    },
    
    setActiveSpace: (spaceId) => set({ activeSpaceId: spaceId }),
    
    moveTabToSpace: (tabId, spaceId) => {
      const state = get()
      const tab = state.tabs[tabId]
      if (!tab) return
      
      const oldSpace = state.spaces[tab.spaceId]
      const newSpace = state.spaces[spaceId]
      
      set({
        tabs: {
          ...state.tabs,
          [tabId]: { ...tab, spaceId }
        },
        spaces: {
          ...state.spaces,
          [tab.spaceId]: {
            ...oldSpace,
            tabs: oldSpace.tabs.filter(id => id !== tabId)
          },
          [spaceId]: {
            ...newSpace,
            tabs: [...newSpace.tabs, tabId]
          }
        }
      })
    },
  
    toggleCommandBar: () => set((state) => ({ isCommandBarOpen: !state.isCommandBarOpen })),
    toggleSplitView: () => set((state) => ({ isSplitView: !state.isSplitView })),
    setSidebarWidth: (width) => {
      set({ sidebarWidth: width })
      saveAfterUpdate()
    },
    
    addFavorite: (favoriteData) => {
      set((state) => {
        // Check if already exists
        const exists = state.favorites.some(fav => fav.url === favoriteData.url)
        if (exists) return state
        
        return {
          favorites: [...state.favorites, { ...favoriteData, addedAt: new Date() }]
        }
      })
      saveAfterUpdate()
    },
    
    removeFavorite: (url) => {
      set((state) => ({
        favorites: state.favorites.filter(fav => fav.url !== url)
      }));
      saveAfterUpdate()
    },
    
    isFavorite: (url) => {
      const state = get()
      return state.favorites.some(fav => fav.url === url)
    },
  
    // Tab caching methods
    cacheTab: (tabId, webviewRef) => set((state) => ({
      tabCache: {
        ...state.tabCache,
        [tabId]: {
          webviewRef,
          isRendered: true,
          lastAccessed: new Date()
        }
      }
    })),
    
    uncacheTab: (tabId) => set((state) => {
      const { [tabId]: _, ...remainingCache } = state.tabCache
      return { tabCache: remainingCache }
    }),
  
    updateTabCache: (tabId, updates) => set((state) => {
      const existingCache = state.tabCache[tabId]
      if (!existingCache) return state
      
      return {
        tabs: {
          ...state.tabs,
          [tabId]: {
            ...state.tabs[tabId],
            cachedState: { ...state.tabs[tabId].cachedState, ...updates }
          }
        }
      }
    }),
  
    clearOldCache: () => set((state) => {
      const now = new Date()
      const maxAge = 30 * 60 * 1000 // 30 minutes
      
      const filteredCache: typeof state.tabCache = {}
      Object.entries(state.tabCache).forEach(([tabId, cache]) => {
        if (now.getTime() - cache.lastAccessed.getTime() < maxAge) {
          filteredCache[tabId] = cache
        }
      })
      
      return { tabCache: filteredCache }
    }),
    
    createBoost: (boostData) => {
      const id = `boost-${Date.now()}`
      set((state) => ({
        boosts: {
          ...state.boosts,
          [id]: { ...boostData, id }
        }
      }))
    },
    
    deleteBoost: (boostId) => set((state) => {
      const { [boostId]: _, ...remainingBoosts } = state.boosts
      const newState = { boosts: remainingBoosts }
      
      saveAfterUpdate()
      
      return newState
    }),
    
    // Storage methods
    saveToStorage: () => {
      const state = get()
      browserStorage.saveState({
        favorites: state.favorites,
        tabs: state.tabs,
        spaces: state.spaces,
        activeSpaceId: state.activeSpaceId,
        activeTabId: state.activeTabId,
        boosts: state.boosts,
        sidebarWidth: state.sidebarWidth
      })
    },
  
    loadFromStorage: () => {
      const storedState = browserStorage.loadState()
      set({
        favorites: storedState.favorites || get().favorites,
        tabs: storedState.tabs || {},
        spaces: storedState.spaces || get().spaces,
        activeSpaceId: storedState.activeSpaceId || get().activeSpaceId,
        activeTabId: storedState.activeTabId || null,
        boosts: storedState.boosts || {},
        sidebarWidth: storedState.sidebarWidth || 280
      })
    },
    
    clearStorage: () => {
      browserStorage.clearState()
    }
  }
});