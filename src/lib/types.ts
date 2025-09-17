export interface FileEntry {
  path: string;
  name?: string;
  children?: FileEntry[];
}

export interface FileNode {
  path: string;
  name: string;
  type: 'file' | 'folder';
  children?: FileNode[];
}

export interface Prompt {
  id: string;
  name: string;
  type: 'frontend' | 'backend';
  content: string;
}

export interface ContextPath {
  path: string;
  type: 'file' | 'folder';
  name: string;
}

export interface AppContextType {
  contextFiles: Record<string, string>;
  togglePathInContext: (path: string, type: 'file' | 'folder', name: string) => Promise<void>;
  clearContext: () => void;
  isPathInContext: (path: string) => boolean;
}
