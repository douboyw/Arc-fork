# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

Arclton is a desktop Arc Browser clone built with Electron, React, TypeScript, and Tailwind CSS. It replicates Arc's innovative tab management, workspace organization, and keyboard-driven workflow in a native desktop application.

## Common Development Commands

### Initial Setup
```bash
npm install        # Install all dependencies
```

### Development
```bash
npm run dev              # Web development server (http://localhost:5173)
npm run electron:dev     # Electron development (launches native app)
npm run electron:compile # Compile TypeScript for Electron
npm run electron:build   # Build distributable desktop app
npm run build           # Build web version for production
npm run preview         # Preview production build locally
```

### Code Quality
```bash
npm run lint       # Run ESLint with TypeScript support
```

## Architecture Overview

### State Management Pattern
The application uses Zustand for centralized state management. The main store (`src/store/browserStore.ts`) manages:

- **Tabs**: Individual browser tabs with URLs, titles, and pinned states
- **Spaces**: Workspace organization (Personal, Work, Research, Shopping)
- **UI State**: Command bar visibility, split view mode, sidebar width
- **Favorites**: Quick-access bookmarked sites
- **Boosts**: Placeholder for custom CSS/JS injection per site

### Component Architecture

1. **App.tsx**: Root component with global keyboard shortcuts and layout orchestration
2. **Sidebar.tsx**: Vertical tab management, space switching, and dropdown navigation
3. **WebView.tsx**: Interactive browser content with functional URL bar and navigation
4. **CommandBar.tsx**: Omnibar for navigation, search, commands, and real-time clock

### Electron Architecture

1. **electron/main.ts**: Main Electron process with window management and security
2. **electron/preload.ts**: Secure bridge between main and renderer processes
3. **tsconfig.electron.json**: TypeScript configuration for Electron ES modules

### Key Design Patterns

- **Tab-Space Relationship**: Tabs belong to spaces via `spaceId`, spaces maintain tab order via `tabs` array
- **Active State Management**: Single `activeTabId` and `activeSpaceId` for UI synchronization
- **Interactive Content System**: `getMockContent()` in WebView with clickable elements and tab creation
- **Global Keyboard Shortcuts**: Comprehensive hotkey system (⌘T, ⌘W, ⌘1-9, ⌘Shift+\, ⌘R)
- **State Updates**: `updateTab()` action for dynamic content and URL changes
- **Real-time UI**: Clock component with live time updates in CommandBar

### TypeScript Configuration

- Strict mode enabled with all strict checks
- Module resolution set to "bundler" for Vite compatibility
- React JSX transform configured
- Target ES2020 with DOM libraries

### Build System

- **Vite**: Fast HMR development and optimized production builds
- **PostCSS**: For Tailwind CSS processing
- **TypeScript**: Compiled as part of build process (`tsc && vite build`)

## Development Workflow

### Adding New Features

1. **New Space Types**: Modify `SpaceType` in `browserStore.ts` and add to initial spaces
2. **New Commands**: Add to `CommandBar.tsx` command handling logic
3. **Interactive Sites**: Extend `getMockContent()` in `WebView.tsx` with clickable actions
4. **Global Shortcuts**: Add to `App.tsx` using `useHotkeys` from `react-hotkeys-hook`
5. **Tab Updates**: Use `updateTab()` store action for dynamic content changes
6. **Electron Features**: Modify `electron/main.ts` for native desktop functionality

### State Updates

Always use Zustand actions for state mutations:
```typescript
const { 
  createTab, 
  closeTab, 
  setActiveTab, 
  updateTab,     // New: for dynamic content updates
  pinTab, 
  unpinTab       // Enhanced pin/unpin functionality
} = useBrowserStore()
```

### Component Animations

Framer Motion is used throughout - maintain consistent animation patterns:
- Layout animations for tab reordering
- Presence animations for mount/unmount
- Spring physics for natural movements

## Testing Approach

Currently no test framework is configured. When adding tests:
- Consider Vitest for unit tests (aligns with Vite)
- React Testing Library for component tests
- Test store actions independently from components

## Performance Considerations

- Tab components use `motion.div` with `layoutId` for smooth animations
- State updates are granular to prevent unnecessary re-renders
- Interactive content is generated on-demand with efficient event handling
- Keyboard shortcuts use `react-hotkeys-hook` for optimized event binding
- Electron process separation ensures UI responsiveness

## Electron Development

### ES Module Configuration
- Project uses `"type": "module"` in package.json
- Electron files compiled as ES modules, not CommonJS
- Use `import.meta.url` and `fileURLToPath()` instead of `__dirname`

### Build Process
1. TypeScript compilation for both React app and Electron processes
2. Vite bundling for optimized renderer process
3. Electron Builder for native app packaging

### Security
- `contextIsolation: true` and `nodeIntegration: false`
- Preload scripts for safe IPC communication
- Window creation restrictions in main process
