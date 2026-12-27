import type { FavoriteItem, Tab, Space, Boost } from './browserStore'

export interface StoredBrowserState {
  favorites: FavoriteItem[]
  tabs: Record<string, Tab>
  spaces: Record<string, Space>
  activeSpaceId: string
  activeTabId: string | null
  boosts: Record<string, Boost>
  sidebarWidth: number
  version: string
}

const STORAGE_KEY = 'arclton-browser-state'
const STORAGE_VERSION = '1.0.0'

// Default state that should match the initial state in browserStore
const DEFAULT_STATE: Partial<StoredBrowserState> = {
  favorites: [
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
  spaces: {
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
  activeSpaceId: 'space-personal',
  activeTabId: null,
  tabs: {},
  boosts: {},
  sidebarWidth: 280,
  version: STORAGE_VERSION
}

export class BrowserStorage {
  private static instance: BrowserStorage
  private saveTimeout: NodeJS.Timeout | null = null

  static getInstance(): BrowserStorage {
    if (!BrowserStorage.instance) {
      BrowserStorage.instance = new BrowserStorage()
    }
    return BrowserStorage.instance
  }

  // Load state from localStorage
  loadState(): Partial<StoredBrowserState> {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (!stored) return DEFAULT_STATE

      const parsed: StoredBrowserState = JSON.parse(stored)
      
      // Version check and migration if needed
      if (parsed.version !== STORAGE_VERSION) {
        console.log('Storage version mismatch, using defaults')
        return DEFAULT_STATE
      }

      // Convert date strings back to Date objects
      parsed.favorites = parsed.favorites.map(fav => ({
        ...fav,
        addedAt: new Date(fav.addedAt)
      }))

      Object.values(parsed.tabs).forEach(tab => {
        tab.createdAt = new Date(tab.createdAt)
        if (tab.lastActive) {
          tab.lastActive = new Date(tab.lastActive)
        }
      })

      return parsed
    } catch (error) {
      console.error('Failed to load browser state from storage:', error)
      return DEFAULT_STATE
    }
  }

  // Save state to localStorage with debouncing
  saveState(state: Partial<StoredBrowserState>): void {
    // Clear existing timeout
    if (this.saveTimeout) {
      clearTimeout(this.saveTimeout)
    }

    // Debounce saves to avoid excessive localStorage writes
    this.saveTimeout = setTimeout(() => {
      try {
        const stateToSave = {
          ...state,
          version: STORAGE_VERSION
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave))
      } catch (error) {
        console.error('Failed to save browser state to storage:', error)
      }
    }, 500) // 500ms debounce
  }

  // Clear all stored state
  clearState(): void {
    localStorage.removeItem(STORAGE_KEY)
  }

  // Export state for backup
  exportState(): string {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored || JSON.stringify(DEFAULT_STATE)
  }

  // Import state from backup
  importState(stateJson: string): boolean {
    try {
      JSON.parse(stateJson) // Validate JSON format
      localStorage.setItem(STORAGE_KEY, stateJson)
      return true
    } catch (error) {
      console.error('Failed to import browser state:', error)
      return false
    }
  }
}

// Singleton instance
export const browserStorage = BrowserStorage.getInstance()
