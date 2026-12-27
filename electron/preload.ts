import { contextBridge, ipcRenderer } from 'electron';

// Define the type for menu actions
export interface ElectronAPI {
  platform: string;
  versions: {
    electron: string;
    chrome: string;
    node: string;
  };
  onMenuAction: (callback: (action: string) => void) => void;
  removeMenuListeners: () => void;
  onWindowEvent: (event: string, callback: () => void) => void;
}

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  versions: {
    electron: process.versions.electron,
    chrome: process.versions.chrome,
    node: process.versions.node,
  },
  
  // Menu action handlers
  onMenuAction: (callback: (action: string) => void) => {
    const menuChannels = [
      'new-tab',
      'close-tab', 
      'new-space',
      'toggle-split-view',
      'pin-tab',
      'duplicate-tab',
      'next-tab',
      'previous-tab',
      'find-in-page',
      'open-preferences',
      'show-about',
      'show-shortcuts'
    ];
    
    menuChannels.forEach(channel => {
      ipcRenderer.on(channel, () => callback(channel));
    });
  },
  
  removeMenuListeners: () => {
    ipcRenderer.removeAllListeners('new-tab');
    ipcRenderer.removeAllListeners('close-tab');
    ipcRenderer.removeAllListeners('new-space');
    ipcRenderer.removeAllListeners('toggle-split-view');
    ipcRenderer.removeAllListeners('pin-tab');
    ipcRenderer.removeAllListeners('duplicate-tab');
    ipcRenderer.removeAllListeners('next-tab');
    ipcRenderer.removeAllListeners('previous-tab');
    ipcRenderer.removeAllListeners('find-in-page');
    ipcRenderer.removeAllListeners('open-preferences');
    ipcRenderer.removeAllListeners('show-about');
    ipcRenderer.removeAllListeners('show-shortcuts');
  },
  
  // Window event handlers
  onWindowEvent: (event: string, callback: () => void) => {
    const validEvents = ['window-focus', 'window-blur'];
    if (validEvents.includes(event)) {
      ipcRenderer.on(event, callback);
    }
  }
} as ElectronAPI);
