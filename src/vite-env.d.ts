/// <reference types="vite/client" />

interface ElectronAPI {
  copyToClipboard: (text: string) => Promise<boolean>;
  getPlatform: () => Promise<string>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};
