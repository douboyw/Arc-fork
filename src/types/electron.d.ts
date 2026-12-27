declare global {
  interface Window {
    electronAPI: {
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
  }

  interface HTMLWebViewElement extends HTMLElement {
    src: string;
    canGoBack(): boolean;
    canGoForward(): boolean;
    goBack(): void;
    goForward(): void;
    reload(): void;
    addEventListener(event: string, callback: (event: any) => void): void;
    removeEventListener(event: string, callback: (event: any) => void): void;
  }

  namespace JSX {
    interface IntrinsicElements {
      webview: React.DetailedHTMLProps<React.HTMLAttributes<HTMLWebViewElement>, HTMLWebViewElement> & {
        src?: string;
        allowpopups?: boolean;
        webpreferences?: string;
      };
    }
  }
}

export {};
