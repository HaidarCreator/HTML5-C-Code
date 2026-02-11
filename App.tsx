import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Files, 
  Settings, 
  X, 
  Code2, 
  Search, 
  GitBranch, 
  Hash, 
  Monitor,
  Eye,
  EyeOff,
  ChevronRight,
  Bug,
  Terminal as TerminalIcon,
  Download
} from 'lucide-react';
import prettier from 'prettier/standalone';
import parserBabel from 'prettier/parser-babel';
import parserHtml from 'prettier/parser-html';
import parserPostcss from 'prettier/parser-postcss';
import parserEstree from 'prettier/estree';
import JSZip from 'jszip';

import { 
  FileNode, 
  Tab, 
  ActivePanel, 
  FileType, 
  AppSettings, 
  SearchState, 
  DebugState, 
  Command, 
  ProjectMode,
  BlameInfo
} from './types';
import Editor from './components/Editor';
import Explorer from './components/Explorer';
import StatusBar from './components/StatusBar';
import Preview from './components/Preview';
import GitPanel from './components/GitPanel';
import SettingsPanel from './components/SettingsPanel';
import SearchWidget from './components/SearchWidget';
import DebugPanel from './components/DebugPanel';
import CommandPalette from './components/CommandPalette';
import ImagePreview from './components/ImagePreview';

const MOCK_BLAME: BlameInfo = {
  author: 'Dev',
  timestamp: '2 days ago',
  commitHash: 'a1b2c3d'
};

const HTML5_FILES: FileNode[] = [
  { id: '1', name: 'src', type: 'folder', parentId: null, isOpen: true, gitStatus: 'none', history: [], historyIndex: -1, content: '' },
  { 
    id: '2', 
    name: 'index.html', 
    type: 'html', 
    content: '<!DOCTYPE html>\n<html>\n<head>\n  <meta charset="UTF-8">\n  <title>My Project</title>\n  <link rel="stylesheet" href="styles.css">\n</head>\n<body>\n  <div id="app">\n    <h1>Hello Code Studio!</h1>\n    <p>Try editing this code to see live changes.</p>\n    <button id="click-me">Click me!</button>\n  </div>\n  <script src="script.js"></script>\n</body>\n</html>', 
    parentId: '1', 
    gitStatus: 'none', 
    history: [], 
    historyIndex: 0,
    errors: [],
    breakpoints: [],
    blame: { 1: MOCK_BLAME, 10: MOCK_BLAME }
  },
  { 
    id: '3', 
    name: 'styles.css', 
    type: 'css', 
    content: 'body {\n  font-family: system-ui, -apple-system, sans-serif;\n  background-color: #0f172a;\n  color: #f8fafc;\n  display: flex;\n  justify-content: center;\n  align-items: center;\n  height: 100vh;\n  margin: 0;\n}\n\n#app {\n  text-align: center;\n  padding: 2rem;\n  background: #1e293b;\n  border-radius: 1rem;\n  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);\n}\n\nh1 {\n  color: #38bdf8;\n  margin-bottom: 1rem;\n}\n\nbutton {\n  background: #38bdf8;\n  color: #0f172a;\n  border: none;\n  padding: 0.5rem 1rem;\n  border-radius: 0.5rem;\n  font-weight: bold;\n  cursor: pointer;\n  transition: transform 0.1s;\n}\n\nbutton:active {\n  transform: scale(0.95);\n}', 
    parentId: '1', 
    gitStatus: 'none', 
    history: [], 
    historyIndex: 0,
    errors: [],
    breakpoints: [],
    blame: { 1: MOCK_BLAME }
  },
  { 
    id: '4', 
    name: 'script.js', 
    type: 'javascript', 
    content: 'const button = document.getElementById("click-me");\n\nbutton.addEventListener("click", () => {\n  const colors = ["#38bdf8", "#818cf8", "#c084fc", "#fb7185"];\n  const randomColor = colors[Math.floor(Math.random() * colors.length)];\n  const h1 = document.querySelector("h1");\n  if (h1) h1.style.color = randomColor;\n  console.log("Color changed to:", randomColor);\n});', 
    parentId: '1', 
    gitStatus: 'none', 
    history: [], 
    historyIndex: 0,
    errors: [],
    breakpoints: [],
    blame: { 1: MOCK_BLAME }
  },
];

const CSHARP_FILES: FileNode[] = [
  { 
    id: 'cs-1', 
    name: 'Program.cs', 
    type: 'csharp', 
    content: 'using System;\n\nnamespace MyApp\n{\n    class Program\n    {\n        static void Main(string[] args)\n        {\n            Console.WriteLine("Hello Code Studio C#!");\n            \n            for(int i = 0; i < 5; i++) \n            {\n                Console.WriteLine($"Processing step {i}...");\n            }\n            \n            Console.WriteLine("Done.");\n        }\n    }\n}', 
    parentId: null, 
    gitStatus: 'none', 
    history: [], 
    historyIndex: 0,
    errors: [],
    breakpoints: [],
    blame: { 1: MOCK_BLAME }
  }
];

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  autoSave: { enabled: true, interval: 3000, onBlur: true },
  formatOnSave: true,
  shortcuts: {
    save: { key: 's', ctrl: true, shift: false, alt: false, meta: false, label: 'Save' },
    undo: { key: 'z', ctrl: true, shift: false, alt: false, meta: false, label: 'Undo' },
    redo: { key: 'z', ctrl: true, shift: true, alt: false, meta: false, label: 'Redo' },
    find: { key: 'f', ctrl: true, shift: false, alt: false, meta: false, label: 'Find' },
    format: { key: 'f', ctrl: false, shift: true, alt: true, meta: false, label: 'Format Document' },
    commandPalette: { key: 'p', ctrl: true, shift: true, alt: false, meta: false, label: 'Command Palette' },
    toggleExplorer: { key: 'e', ctrl: true, shift: true, alt: false, meta: false, label: 'Show Explorer' },
    toggleSearch: { key: 'f', ctrl: true, shift: true, alt: false, meta: false, label: 'Show Search' },
    toggleGit: { key: 'g', ctrl: true, shift: true, alt: false, meta: false, label: 'Show Git' },
    toggleDebug: { key: 'd', ctrl: true, shift: true, alt: false, meta: false, label: 'Show Debug' },
    toggleSettings: { key: ',', ctrl: true, shift: false, alt: false, meta: false, label: 'Show Settings' },
    toggleTerminal: { key: '`', ctrl: true, shift: false, alt: false, meta: false, label: 'Toggle Terminal' },
  }
};

export const FileIcon: React.FC<{ type: FileType; size?: number; className?: string }> = ({ type, size = 16, className = "" }) => {
  switch (type) {
    case 'html': return <Code2 size={size} className={`text-orange-500 ${className}`} />;
    case 'css': return <Code2 size={size} className={`text-blue-400 ${className}`} />;
    case 'javascript': return <Code2 size={size} className={`text-yellow-400 ${className}`} />;
    case 'csharp': return <Hash size={size} className={`text-purple-500 ${className}`} />;
    case 'image': return <Monitor size={size} className={`text-purple-400 ${className}`} />;
    case 'folder': return <ChevronRight size={size} className={`text-blue-300 ${className}`} />;
    default: return <Files size={size} className={`text-gray-400 ${className}`} />;
  }
};

const App: React.FC = () => {
  const [projectMode, setProjectMode] = useState<ProjectMode>('html5');
  const [files, setFiles] = useState<FileNode[]>(HTML5_FILES);
  const [activePanel, setActivePanel] = useState<ActivePanel>('explorer');
  const [openTabs, setOpenTabs] = useState<Tab[]>([{ fileId: '2' }]);
  const [activeTabId, setActiveTabId] = useState<string>('2');
  const [bottomPanelVisible, setBottomPanelVisible] = useState<boolean>(true);
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [searchState, setSearchState] = useState<SearchState>({
    find: '', replace: '', options: { caseSensitive: false, useRegex: false, wholeWord: false },
    isOpen: false, showReplace: false, currentIndex: 0, matches: 0,
  });
  
  const [currentBranch] = useState<string>('main');
  const [pendingCommits, setPendingCommits] = useState<number>(0);
  const [isPushing, setIsPushing] = useState<boolean>(false);
  const [showBlame, setShowBlame] = useState<boolean>(false);
  const [debugState, setDebugState] = useState<DebugState>({ 
    isActive: false, 
    isPaused: false, 
    currentLine: null, 
    activeFileId: null 
  });
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'modified' | 'disabled'>('saved');

  const activeFile = useMemo(() => files.find(f => f.id === activeTabId), [files, activeTabId]);

  useEffect(() => {
    document.body.className = `theme-${settings.theme}`;
  }, [settings.theme]);

  const handleSwitchProjectMode = useCallback((mode: ProjectMode): void => {
    if (mode === projectMode) return;
    setProjectMode(mode);
    const newFiles = mode === 'html5' ? HTML5_FILES : CSHARP_FILES;
    setFiles(newFiles);
    setOpenTabs([{ fileId: newFiles[0].id }]);
    setActiveTabId(newFiles[0].id);
  }, [projectMode]);

  const handleFileClick = useCallback((file: FileNode): void => {
    if (file.type === 'folder') {
      setFiles(prev => prev.map(f => f.id === file.id ? { ...f, isOpen: !f.isOpen } : f));
    } else {
      if (!openTabs.find(t => t.fileId === file.id)) {
        setOpenTabs(prev => [...prev, { fileId: file.id }]);
      }
      setActiveTabId(file.id);
    }
  }, [openTabs]);

  const handleCloseTab = useCallback((fileId: string): void => {
    const newTabs = openTabs.filter(t => t.fileId !== fileId);
    setOpenTabs(newTabs);
    if (activeTabId === fileId && newTabs.length > 0) {
      setActiveTabId(newTabs[0].fileId);
    } else if (newTabs.length === 0) {
      setActiveTabId('');
    }
  }, [openTabs, activeTabId]);

  const handleFormat = useCallback(async (): Promise<void> => {
    if (!activeFile || activeFile.type === 'image' || activeFile.type === 'folder') return;
    
    setSaveStatus('saving');
    try {
      let parser = '';
      let plugins = [];
      
      if (activeFile.type === 'javascript') {
        parser = 'babel';
        plugins = [parserBabel, parserEstree];
      } else if (activeFile.type === 'html') {
        parser = 'html';
        plugins = [parserHtml];
      } else if (activeFile.type === 'css') {
        parser = 'css';
        plugins = [parserPostcss];
      }

      if (parser) {
        const formatted = await prettier.format(activeFile.content, {
          parser,
          plugins,
          semi: true,
          singleQuote: true,
        });
        
        setFiles(prev => prev.map(f => f.id === activeTabId ? { ...f, content: formatted, gitStatus: f.gitStatus === 'none' ? 'modified' : f.gitStatus } : f));
      }
    } catch (err) {
      console.error('Format error:', err);
    } finally {
      setTimeout(() => setSaveStatus('saved'), 500);
    }
  }, [activeFile, activeTabId]);

  const handleCreateFile = useCallback((name: string, parentId: string | null): void => {
    const extension = name.split('.').pop();
    const type: FileType = 
      extension === 'cs' ? 'csharp' : 
      extension === 'html' ? 'html' : 
      extension === 'css' ? 'css' :
      extension === 'js' ? 'javascript' : 'html';
      
    const newFile: FileNode = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      type,
      content: '',
      parentId,
      history: [],
      historyIndex: -1,
      errors: [],
      breakpoints: []
    };
    setFiles(prev => [...prev, newFile]);
    handleFileClick(newFile);
  }, [handleFileClick]);

  const handleCreateFolder = useCallback((name: string, parentId: string | null): void => {
    const newFolder: FileNode = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      type: 'folder',
      content: '',
      parentId,
      isOpen: true,
      history: [],
      historyIndex: -1
    };
    setFiles(prev => [...prev, newFolder]);
  }, []);

  const handleDeleteFile = useCallback((id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
    handleCloseTab(id);
  }, [handleCloseTab]);

  const handleRenameFile = useCallback((id: string, newName: string) => {
    setFiles(prev => prev.map(f => f.id === id ? { ...f, name: newName } : f));
  }, []);

  const handleDuplicateFile = useCallback((file: FileNode) => {
    const newFile = { ...file, id: Math.random().toString(36).substr(2, 9), name: `${file.name} Copy` };
    setFiles(prev => [...prev, newFile]);
  }, []);

  const handleGitAction = useCallback((fileId: string, action: 'stage' | 'unstage' | 'revert') => {
    setFiles(prev => prev.map(f => {
      if (f.id !== fileId) return f;
      if (action === 'stage') return { ...f, gitStatus: 'staged' };
      if (action === 'unstage') return { ...f, gitStatus: 'modified' };
      if (action === 'revert') return { ...f, gitStatus: 'none' };
      return f;
    }));
  }, []);

  const handleCommit = useCallback((message: string) => {
    setFiles(prev => prev.map(f => f.gitStatus === 'staged' ? { ...f, gitStatus: 'none' } : f));
    setPendingCommits(prev => prev + 1);
  }, []);

  const handlePush = useCallback(() => {
    setIsPushing(true);
    setTimeout(() => {
      setIsPushing(false);
      setPendingCommits(0);
    }, 2000);
  }, []);

  const handleDownloadProject = useCallback(async () => {
    setSaveStatus('saving');
    const zip = new JSZip();

    // Helper to get full path of a file
    const getFullPath = (file: FileNode): string => {
      const parts = [file.name];
      let current = file;
      while (current.parentId) {
        const parent = files.find(f => f.id === current.parentId);
        if (!parent) break;
        parts.unshift(parent.name);
        current = parent;
      }
      return parts.join('/');
    };

    files.forEach(file => {
      if (file.type === 'folder') {
        // Zip creates folders implicitly when a file is added to a path, 
        // but we can ensure empty folders exist too.
        zip.folder(getFullPath(file));
      } else {
        zip.file(getFullPath(file), file.content);
      }
    });

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'project.zip';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    setSaveStatus('saved');
  }, [files]);

  const commands: Command[] = useMemo(() => [
    { id: 'mode.html5', label: 'Use HTML5 Mode', category: 'Environment', action: () => handleSwitchProjectMode('html5') },
    { id: 'mode.csharp', label: 'Use C# Mode', category: 'Environment', action: () => handleSwitchProjectMode('csharp') },
    { id: 'view.explorer', label: 'Show Explorer', category: 'View', action: () => setActivePanel('explorer') },
    { id: 'view.search', label: 'Search', category: 'View', action: () => setActivePanel('search') },
    { id: 'view.git', label: 'Git Control', category: 'View', action: () => setActivePanel('git') },
    { id: 'view.settings', label: 'Settings', category: 'View', action: () => setActivePanel('settings') },
    { id: 'editor.format', label: 'Format Document', category: 'Editor', action: handleFormat },
    { id: 'project.download', label: 'Download Project as ZIP', category: 'File', action: handleDownloadProject },
  ], [handleSwitchProjectMode, handleFormat, handleDownloadProject]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        handleFormat();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleFormat]);

  return (
    <div className="flex flex-col h-screen overflow-hidden text-[var(--fg-editor)] bg-[var(--bg-editor)] font-sans theme-transition">
      <CommandPalette 
        isOpen={isCommandPaletteOpen} 
        onClose={() => setIsCommandPaletteOpen(false)} 
        commands={commands} 
      />
      
      <div className="flex-1 flex overflow-hidden">
        {/* Activity Bar */}
        <div className="w-12 bg-[var(--bg-activitybar)] flex flex-col items-center py-4 space-y-6 border-r border-[var(--border)] theme-transition">
          {[
            { id: 'explorer', icon: <Files size={24} /> },
            { id: 'search', icon: <Search size={24} /> },
            { id: 'git', icon: <GitBranch size={24} /> },
            { id: 'debug', icon: <Bug size={24} /> },
            { id: 'settings', icon: <Settings size={24} /> }
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActivePanel(item.id as ActivePanel)}
              className={`p-2 transition-colors ${activePanel === item.id ? 'text-[var(--fg-activitybar-active)] border-l-2 border-[var(--fg-activitybar-active)]' : 'text-[var(--fg-activitybar)] hover:text-[var(--fg-activitybar-active)]'}`}
            >
              {item.icon}
            </button>
          ))}
          <div className="flex-1" />
          <button onClick={() => setShowPreview(!showPreview)} className={`p-2 transition-colors ${showPreview ? 'text-[var(--fg-activitybar-active)]' : 'text-[var(--fg-activitybar)] hover:text-[var(--fg-activitybar-active)]'}`}>
             {showPreview ? <EyeOff size={24} /> : <Eye size={24} />}
          </button>
        </div>

        {/* Sidebar */}
        <div className="w-64 bg-[var(--bg-sidebar)] flex flex-col border-r border-[var(--border)] theme-transition">
          {activePanel === 'explorer' && (
            <div className="flex flex-col h-full">
              <div className="p-3 border-b border-[var(--border)] bg-black/10">
                <div className="flex items-center space-x-2 mb-2 px-1">
                   <Monitor size={14} className="text-[var(--accent)]" />
                   <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--fg-tabs)]">Project Type</span>
                </div>
                <div className="flex items-center p-0.5 bg-[var(--bg-input)] rounded-md border border-[var(--border)]">
                  <button 
                    onClick={() => handleSwitchProjectMode('html5')}
                    className={`flex-1 flex items-center justify-center py-1 rounded text-[10px] font-bold transition-all ${projectMode === 'html5' ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm' : 'text-[var(--fg-tabs)] hover:text-[var(--fg-tabs-active)]'}`}
                  >
                    HTML5
                  </button>
                  <button 
                    onClick={() => handleSwitchProjectMode('csharp')}
                    className={`flex-1 flex items-center justify-center py-1 rounded text-[10px] font-bold transition-all ${projectMode === 'csharp' ? 'bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm opacity-80' : 'text-[var(--fg-tabs)] hover:text-[var(--fg-tabs-active)]'}`}
                  >
                    C#
                  </button>
                </div>
              </div>
              <Explorer 
                files={files} 
                onFileClick={handleFileClick} 
                activeFileId={activeTabId} 
                onCreateFile={handleCreateFile} 
                onCreateFolder={handleCreateFolder}
                onDeleteFile={handleDeleteFile}
                onRenameFile={handleRenameFile}
                onDuplicateFile={handleDuplicateFile}
                onDownloadProject={handleDownloadProject}
              />
            </div>
          )}
          {activePanel === 'git' && (
            <GitPanel 
              files={files} 
              onAction={handleGitAction} 
              onCommit={handleCommit} 
              onPush={handlePush} 
              onFileClick={handleFileClick} 
              pendingCommits={pendingCommits} 
              isPushing={isPushing}
            />
          )}
          {activePanel === 'debug' && (
            <DebugPanel 
              files={files} 
              debugState={debugState} 
              onStart={() => setDebugState(prev => ({ ...prev, isActive: true }))} 
              onStop={() => setDebugState(prev => ({ ...prev, isActive: false }))}
              onContinue={() => {}} 
              onStep={() => {}}
            />
          )}
          {activePanel === 'settings' && <SettingsPanel settings={settings} onSettingsChange={setSettings} />}
          {activePanel === 'search' && (
            <div className="p-4 text-xs italic text-[var(--fg-tabs)]">Search functionality coming soon...</div>
          )}
        </div>

        {/* Editor Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
          {searchState.isOpen && <SearchWidget state={searchState} setState={setSearchState} onReplace={() => {}} />}
          
          <div className="h-9 bg-[var(--bg-tabs)] flex items-center overflow-x-auto border-b border-[var(--border)] theme-transition no-scrollbar">
            {openTabs.map(tab => {
              const file = files.find(f => f.id === tab.fileId);
              if (!file) return null;
              return (
                <div
                  key={tab.fileId}
                  onClick={() => setActiveTabId(tab.fileId)}
                  className={`flex items-center h-full px-3 py-1 cursor-pointer min-w-[120px] max-w-[200px] border-r border-[var(--border)] transition-colors group ${activeTabId === tab.fileId ? 'bg-[var(--bg-tabs-active)] text-[var(--fg-tabs-active)] shadow-[inset_0_-1px_0_var(--accent)]' : 'text-[var(--fg-tabs)] hover:bg-black/5 hover:text-[var(--fg-tabs-active)]'}`}
                >
                  <FileIcon type={file.type} size={14} className="mr-2 flex-shrink-0" />
                  <span className="text-xs truncate flex-1">{file.name}</span>
                  <button onClick={(e) => { e.stopPropagation(); handleCloseTab(tab.fileId); }} className="ml-2 opacity-0 group-hover:opacity-100 p-0.5 rounded-sm hover:bg-white/10 transition-opacity">
                    <X size={12} />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="flex-1 flex overflow-hidden">
            <div className={`flex-1 flex flex-col overflow-hidden ${showPreview ? 'w-1/2' : 'w-full'} transition-all`}>
              {activeFile ? (
                activeFile.type === 'image' ? (
                  <ImagePreview content={activeFile.content} name={activeFile.name} />
                ) : (
                  <Editor 
                    content={activeFile.content} 
                    language={activeFile.type} 
                    errors={activeFile.errors}
                    onChange={(val) => {
                      setFiles(prev => prev.map(f => f.id === activeTabId ? { ...f, content: val, gitStatus: f.gitStatus === 'none' ? 'modified' : f.gitStatus } : f));
                    }} 
                    onCodeAction={() => {}}
                    showBlame={showBlame}
                  />
                )
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center opacity-20 select-none">
                  <TerminalIcon size={120} className="mb-6 opacity-40 text-[var(--fg-editor)]" />
                  <h2 className="text-2xl font-bold uppercase tracking-tighter text-[var(--fg-editor)]">Code Studio</h2>
                  <p className="mt-2 text-sm italic text-[var(--fg-editor)]">Open a file to start coding</p>
                </div>
              )}
            </div>
            {showPreview && (activeFile?.type !== 'image') && (
              <div className="w-1/2 border-l border-[var(--border)] bg-white theme-transition">
                <Preview files={files} projectMode={projectMode} />
              </div>
            )}
          </div>
        </div>
      </div>

      <StatusBar 
        activeFile={activeFile} 
        onToggleTerminal={() => setBottomPanelVisible(!bottomPanelVisible)} 
        onNewTerminal={() => {}}
        pendingCommits={pendingCommits} 
        isPushing={isPushing} 
        onPush={handlePush} 
        currentBranch={currentBranch}
        autoSaveStatus={saveStatus}
        showBlame={showBlame}
        onToggleBlame={() => setShowBlame(!showBlame)}
        onFormat={handleFormat}
      />
    </div>
  );
};

export default App;