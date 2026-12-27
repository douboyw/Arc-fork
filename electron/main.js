import { app, BrowserWindow, shell, Menu } from 'electron';
import path from 'path';
import fs from 'fs';
import isDev from 'electron-is-dev';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
let mainWindow = null;
function createApplicationMenu() {
    const isMac = process.platform === 'darwin';
    const template = [
        // macOS App Menu
        ...(isMac ? [{
                label: app.getName(),
                submenu: [
                    { role: 'about' },
                    { type: 'separator' },
                    {
                        label: 'Preferences...',
                        accelerator: 'Cmd+,',
                        click: () => {
                            mainWindow?.webContents.send('open-preferences');
                        }
                    },
                    { type: 'separator' },
                    { role: 'services' },
                    { type: 'separator' },
                    { role: 'hide' },
                    { role: 'hideOthers' },
                    { role: 'unhide' },
                    { type: 'separator' },
                    { role: 'quit' }
                ]
            }] : []),
        // File Menu
        {
            label: 'File',
            submenu: [
                {
                    label: 'New Tab',
                    accelerator: 'CmdOrCtrl+T',
                    click: () => {
                        mainWindow?.webContents.send('new-tab');
                    }
                },
                {
                    label: 'Close Tab',
                    accelerator: 'CmdOrCtrl+W',
                    click: () => {
                        mainWindow?.webContents.send('close-tab');
                    }
                },
                { type: 'separator' },
                {
                    label: 'New Space',
                    accelerator: 'CmdOrCtrl+Shift+N',
                    click: () => {
                        mainWindow?.webContents.send('new-space');
                    }
                },
                { type: 'separator' },
                ...(isMac ? [] : [{ role: 'quit' }])
            ]
        },
        // Edit Menu
        {
            label: 'Edit',
            submenu: [
                { role: 'undo' },
                { role: 'redo' },
                { type: 'separator' },
                { role: 'cut' },
                { role: 'copy' },
                { role: 'paste' },
                { role: 'selectAll' },
                { type: 'separator' },
                {
                    label: 'Find',
                    accelerator: 'CmdOrCtrl+F',
                    click: () => {
                        mainWindow?.webContents.send('find-in-page');
                    }
                }
            ]
        },
        // View Menu
        {
            label: 'View',
            submenu: [
                {
                    label: 'Toggle Split View',
                    accelerator: 'CmdOrCtrl+Shift+\\',
                    click: () => {
                        mainWindow?.webContents.send('toggle-split-view');
                    }
                },
                { type: 'separator' },
                { role: 'reload' },
                { role: 'forceReload' },
                { role: 'toggleDevTools' },
                { type: 'separator' },
                { role: 'resetZoom' },
                { role: 'zoomIn' },
                { role: 'zoomOut' },
                { type: 'separator' },
                { role: 'togglefullscreen' }
            ]
        },
        // Tab Menu
        {
            label: 'Tab',
            submenu: [
                {
                    label: 'Pin Tab',
                    accelerator: 'CmdOrCtrl+Shift+P',
                    click: () => {
                        mainWindow?.webContents.send('pin-tab');
                    }
                },
                {
                    label: 'Duplicate Tab',
                    accelerator: 'CmdOrCtrl+Shift+D',
                    click: () => {
                        mainWindow?.webContents.send('duplicate-tab');
                    }
                },
                { type: 'separator' },
                {
                    label: 'Next Tab',
                    accelerator: 'CmdOrCtrl+Shift+Right',
                    click: () => {
                        mainWindow?.webContents.send('next-tab');
                    }
                },
                {
                    label: 'Previous Tab',
                    accelerator: 'CmdOrCtrl+Shift+Left',
                    click: () => {
                        mainWindow?.webContents.send('previous-tab');
                    }
                }
            ]
        },
        // Window Menu
        {
            label: 'Window',
            submenu: [
                { role: 'minimize' },
                { role: 'close' },
                ...(isMac ? [
                    { type: 'separator' },
                    { role: 'front' }
                ] : [])
            ]
        },
        // Help Menu
        {
            label: 'Help',
            submenu: [
                {
                    label: 'About Arclton',
                    click: () => {
                        mainWindow?.webContents.send('show-about');
                    }
                },
                {
                    label: 'Keyboard Shortcuts',
                    accelerator: 'CmdOrCtrl+?',
                    click: () => {
                        mainWindow?.webContents.send('show-shortcuts');
                    }
                },
                { type: 'separator' },
                {
                    label: 'Learn More',
                    click: async () => {
                        await shell.openExternal('https://github.com/username/arclton');
                    }
                }
            ]
        }
    ];
    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}
function createWindow() {
    // Window state management
    const windowState = {
        width: 1200,
        height: 800,
        x: undefined,
        y: undefined,
    };
    mainWindow = new BrowserWindow({
        ...windowState,
        minWidth: 800,
        minHeight: 600,
        titleBarStyle: 'hiddenInset',
        trafficLightPosition: { x: 15, y: 15 },
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js'),
            devTools: isDev, // Only enable devTools in development
            webSecurity: true, // Enable web security
            allowRunningInsecureContent: false,
            experimentalFeatures: false,
            webviewTag: true, // Enable webview tag for embedded browsing
        },
        icon: path.join(__dirname, '../public/icon.png'),
        show: false, // Don't show until ready
    });
    // Show window when ready to prevent visual flash
    mainWindow.once('ready-to-show', () => {
        mainWindow?.show();
        // Focus window on creation
        if (isDev) {
            mainWindow?.webContents.openDevTools();
        }
    });
    // Load the app
    if (isDev) {
        console.log('Loading development URL: http://localhost:5173');
        mainWindow.loadURL('http://localhost:5173');
    }
    else {
        const htmlPath = path.join(__dirname, '../dist/index.html');
        console.log('Loading production file:', htmlPath);
        console.log('File exists:', fs.existsSync(htmlPath));
        mainWindow.loadFile(htmlPath);
    }
    // Add error handling
    mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
        console.error('Failed to load:', errorCode, errorDescription);
    });
    mainWindow.webContents.on('dom-ready', () => {
        console.log('DOM is ready');
    });
    // Handle window events
    mainWindow.on('focus', () => {
        mainWindow?.webContents.send('window-focus');
    });
    mainWindow.on('blur', () => {
        mainWindow?.webContents.send('window-blur');
    });
    // Open external links in the default browser
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}
// This method will be called when Electron has finished initialization
app.whenReady().then(() => {
    createApplicationMenu();
    createWindow();
    // macOS dock integration
    if (process.platform === 'darwin' && app.dock) {
        // Set dock badge to show number of tabs (example)
        app.dock.setBadge('');
        // Create dock menu
        const dockMenu = Menu.buildFromTemplate([
            {
                label: 'New Tab',
                click: () => {
                    mainWindow?.webContents.send('new-tab');
                }
            },
            {
                label: 'New Space',
                click: () => {
                    mainWindow?.webContents.send('new-space');
                }
            }
        ]);
        app.dock.setMenu(dockMenu);
    }
    app.on('activate', () => {
        // On macOS, re-create a window when the dock icon is clicked
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
// Quit when all windows are closed
app.on('window-all-closed', () => {
    // On macOS, keep the app running unless explicitly quit
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
// Security: Prevent new window creation and handle webview security
app.on('web-contents-created', (_, contents) => {
    contents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });
    // Additional security for webviews
    contents.on('will-attach-webview', (event, webPreferences, params) => {
        // Strip away preload scripts if unused or verify their location is legitimate
        delete webPreferences.preload;
        // Disable Node.js integration
        webPreferences.nodeIntegration = false;
        // Enable context isolation
        webPreferences.contextIsolation = true;
        // Verify URL being loaded
        if (!params.src.startsWith('https://') && !params.src.startsWith('http://')) {
            event.preventDefault();
        }
    });
    // Block navigation to non-HTTP(S) protocols
    contents.on('will-navigate', (event, url) => {
        const parsedUrl = new URL(url);
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
            event.preventDefault();
        }
    });
});
