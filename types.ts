export type FileType = 'html' | 'css' | 'javascript' | 'folder' | 'image' | 'csharp';

export type GitStatus = 'none' | 'modified' | 'staged' | 'conflict';

export interface ErrorItem {
  id: string;
  line: number;
  message: string;
  severity: 'error' | 'warning';
  suggestion?: string;
}

export interface BlameInfo {
  author: string;
  timestamp: string;
  commitHash: string;
}

export interface FileNode {
  id: string;
  name: string;
  type: FileType;
  content: string;
  parentId: string | null;
  isOpen?: boolean;
  gitStatus?: GitStatus;
  history: string[];
  historyIndex: number;
  errors?: ErrorItem[];
  breakpoints?: number[];
  blame?: Record<number, BlameInfo>; // Key is line number
}

export interface Commit {
  hash: string;
  message: string;
  timestamp: string;
  branch: string;
  filesSnapshot: FileNode[]; 
}

export interface Tab {
  fileId: string;
}

export type ActivePanel = 'explorer' | 'search' | 'git' | 'debug' | 'extensions' | 'settings';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface SearchOptions {
  caseSensitive: boolean;
  useRegex: boolean;
  wholeWord: boolean;
}

export interface SearchState {
  find: string;
  replace: string;
  options: SearchOptions;
  isOpen: boolean;
  showReplace: boolean;
  currentIndex: number;
  matches: number;
}

export interface DebugState {
  isActive: boolean;
  isPaused: boolean;
  currentLine: number | null;
  activeFileId: string | null;
}

export interface KeyboardShortcut {
  key: string;
  ctrl: boolean;
  shift: boolean;
  alt: boolean;
  meta: boolean;
  label: string;
}

export type ShortcutAction = 
  | 'save' | 'undo' | 'redo' | 'find' | 'format' | 'commandPalette'
  | 'toggleExplorer' | 'toggleSearch' | 'toggleGit' | 'toggleDebug' 
  | 'toggleSettings' | 'toggleTerminal';

export interface AppSettings {
  theme: 'dark' | 'light';
  autoSave: {
    enabled: boolean;
    interval: number;
    onBlur: boolean;
  };
  formatOnSave: boolean;
  shortcuts: Record<ShortcutAction, KeyboardShortcut>;
}

export interface Command {
  id: string;
  label: string;
  shortcut?: string;
  action: () => void;
  category?: string;
}

export type CodeActionType = 'copy' | 'openFile' | 'wrapAbbreviation' | 'extractComponent';

export interface GutterMenuState {
  visible: boolean;
  x: number;
  y: number;
  line: number;
  error?: ErrorItem;
}

export interface ExplorerMenuState {
  visible: boolean;
  x: number;
  y: number;
  file: FileNode | null;
}

export interface FoldRange {
  startLine: number;
  endLine: number;
}

export interface TerminalEntry {
  text: string;
  type: 'info' | 'error' | 'success' | 'command';
  action?: {
    label: string;
    onClick: () => void;
  };
}

export interface Suggestion {
  label: string;
  detail?: string;
  type: 'tag' | 'keyword' | 'property' | 'snippet' | 'variable';
  insertText: string;
}

export interface AutocompleteState {
  visible: boolean;
  x: number;
  y: number;
  filteredSuggestions: Suggestion[];
  selectedIndex: number;
  triggerWord: string;
}

export type ProjectMode = 'html5' | 'csharp';