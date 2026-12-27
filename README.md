# Arclton

A modern Arc Browser clone built with React, TypeScript, Tailwind CSS, and Electron. Experience Arc's innovative tab management and workspace organization in a native desktop application with full keyboard shortcut support.

## Features

### 🌟 Core Arc-Inspired Features
- **Spaces**: Organize tabs into themed workspaces (Personal, Work, Research, Shopping)
- **Vertical Tab Management**: Clean sidebar with tab organization and pinning
- **Command Bar**: Quick access to navigation, tab switching, and commands (`⌘T`)
- **Split View**: View two tabs side by side for enhanced productivity
- **Enhanced Favorites**: Rich bookmarks with favicons, titles, tags, and smart management
- **Tab Caching**: Seamless tab switching without page reloads (preserves state)

### 🎨 User Interface
- **Arc-Inspired Design**: Faithful recreation of Arc's visual language
- **Smooth Animations**: Framer Motion powered transitions and interactions
- **Responsive Layout**: Optimized for different screen sizes
- **Keyboard Shortcuts**: Efficient navigation with hotkeys

### 🔧 Technical Features
- **Real Web Content**: Full Electron webview integration with live websites
- **Page Caching**: Maintains page state when switching tabs (no reloads)
- **Persistent Storage**: Automatic saving of tabs, favorites, and browser state
- **Smart Memory Management**: Limits cached tabs to prevent memory bloat
- **State Management**: Zustand for efficient application state
- **Enhanced Favorites**: Rich metadata with favicons, titles, and timestamps
- **URL Detection**: Smart handling of URLs vs search queries

## Tech Stack

- **Desktop**: Electron with ES Modules
- **Frontend**: React 18 with TypeScript
- **Styling**: Tailwind CSS 4.0
- **State Management**: Zustand
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Build Tool**: Vite + Electron Builder
- **Keyboard Shortcuts**: react-hotkeys-hook
- **UI Components**: Radix UI primitives

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd arclton
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev              # Web development
npm run electron:dev     # Electron development
```

4. For web version: Open your browser and navigate to `http://localhost:5173`
   For desktop version: The Electron app will launch automatically

### Building for Distribution

To create a distributable Electron app:

```bash
npm run electron:build
```

This creates:
- `release/mac-arm64/Arclton.app` - Native macOS app
- `release/Arclton-0.5.0-arm64-mac.zip` - Packaged app for distribution

## Usage

### Navigation
- **⌘T**: Open Command Bar for quick navigation
- **⌘W**: Close current tab
- **⌘Shift+\**: Toggle split view
- **⌘1-9**: Switch to tab by number
- **⌘R**: Refresh current tab
- **ESC**: Close Command Bar or modals
- Click sidebar tabs to switch between them
- Use the "+" buttons to create new tabs

### Spaces
- Switch between spaces using the colored dots in the sidebar
- Each space maintains its own set of tabs
- Default spaces: Personal (🏠), Work (💼), Research (🔬), Shopping (🛍️)

### Tab Management
- **Pin tabs**: Hover over a tab and click the pin icon
- **Close tabs**: Hover over a tab and click the X icon
- **Split view**: Use Command Bar and search for "split view"
- **Tab Caching**: Switch between tabs instantly without page reloads
- **Persistent State**: Tabs maintain their scroll position and form data
- **Memory Efficient**: Only recent tabs stay cached (configurable limit)

### Favorites & Bookmarks
- **Rich Favorites**: Save sites with automatic title and favicon detection
- **Star Button**: Click the star in any tab's URL bar to favorite instantly
- **Visual Sidebar**: Favorites display with favicons and fallback letters
- **Smart Management**: Prevents duplicate favorites, persistent across sessions
- **Tagging System**: Organize favorites with custom tags (extensible)

### Command Bar Features
- **URL Navigation**: Enter URLs directly (with or without https://)
- **Search**: Enter search terms for Google search
- **Tab Switching**: Search and switch to existing tabs
- **Quick Commands**: Access split view and other features
- **Favorites**: Quick access to bookmarked sites

## Development

### Project Structure
```
├── electron/                # Electron main process
│   ├── main.ts             # Main Electron process
│   └── preload.ts          # Preload script for security
├── src/                    # React application
│   ├── components/         # React components
│   │   ├── CommandBar.tsx  # Search and navigation with clock
│   │   ├── Sidebar.tsx     # Tab and space management
│   │   └── WebView.tsx     # Real webview with caching & favorites
│   ├── store/              # State management
│   │   ├── browserStore.ts # Enhanced Zustand store with caching
│   │   └── storage.ts      # Persistent localStorage system
│   ├── App.tsx            # Main application with hotkeys
│   └── main.tsx           # Entry point
├── tsconfig.electron.json  # TypeScript config for Electron
└── release/               # Built distributables
```

### Available Scripts
- `npm run dev` - Start web development server
- `npm run electron:dev` - Start Electron development
- `npm run electron:compile` - Compile TypeScript for Electron
- `npm run electron:build` - Build distributable Electron app
- `npm run build` - Build web version for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Customization
- **Themes**: Modify CSS custom properties in `src/index.css`
- **Spaces**: Add new space types in `browserStore.ts`
- **Mock Content**: Extend `getMockContent()` in `WebView.tsx`
- **Commands**: Add new commands in `CommandBar.tsx`

## Browser Features Implemented

✅ **Implemented**
- Native desktop application (Electron)
- **Real web content** with full Electron webview integration
- **Tab caching system** - no page reloads when switching tabs
- **Persistent storage** - saves tabs, favorites, and state automatically
- **Enhanced favorites** with favicons, metadata, and star button
- Comprehensive keyboard shortcuts (⌘T, ⌘W, ⌘1-9, etc.)
- Vertical tab sidebar with pin/unpin functionality
- Spaces (workspaces) with dropdown navigation
- Advanced command bar with real-time clock
- Interactive tab management and navigation
- Functional URL bar with smart search/navigation
- Split view with smooth transitions
- Memory-efficient caching with configurable limits
- Smooth animations and transitions

🚧 **Planned**
- Boosts (custom CSS/JS injection)
- Tab groups and folders
- Advanced favorites organization (folders, tags filtering)
- Menu bar and system integration
- Auto-updater for releases
- Sync across devices
- Extensions support
- History and session management
- Advanced caching preferences

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is for educational purposes and demonstrates Arc Browser's interface concepts. Not affiliated with The Browser Company.

## Acknowledgments

- [Arc Browser](https://arc.net) - Inspiration for design and features
- [The Browser Company](https://thebrowser.company) - Original Arc Browser creators
- [Tailwind CSS](https://tailwindcss.com) - Styling framework
- [Framer Motion](https://framer.com/motion) - Animation library
