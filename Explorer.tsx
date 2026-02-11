import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronRight, Files, FilePlus, FolderPlus, Code2, Download } from 'lucide-react';
import { FileNode, FileType, ExplorerMenuState } from '../types';
import { FileIcon } from '../App';
import ExplorerContextMenu from './ExplorerContextMenu';

interface ExplorerProps {
  files: FileNode[];
  onFileClick: (file: FileNode) => void;
  activeFileId: string;
  onCreateFile: (name: string, parentId: string | null) => void;
  onCreateFolder: (name: string, parentId: string | null) => void;
  onDeleteFile: (id: string) => void;
  onRenameFile: (id: string, newName: string) => void;
  onDuplicateFile: (file: FileNode) => void;
  onDownloadProject?: () => void;
}

const Explorer: React.FC<ExplorerProps> = ({ 
  files, 
  onFileClick, 
  activeFileId, 
  onCreateFile, 
  onCreateFolder,
  onDeleteFile,
  onRenameFile,
  onDuplicateFile,
  onDownloadProject
}) => {
  const [creating, setCreating] = useState<{ type: 'file' | 'folder', parentId: string | null } | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [contextMenu, setContextMenu] = useState<ExplorerMenuState>({ visible: false, x: 0, y: 0, file: null });
  
  const inputRef = useRef<HTMLInputElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (creating && inputRef.current) {
      inputRef.current.focus();
    }
    if (renamingId && renameInputRef.current) {
      renameInputRef.current.focus();
      const file = files.find(f => f.id === renamingId);
      if (file) setNewName(file.name);
    }
  }, [creating, renamingId, files]);

  const handleCreateSubmit = (e: React.KeyboardEvent | React.FocusEvent) => {
    if ('key' in e && e.key === 'Escape') {
      setCreating(null);
      setNewName('');
      return;
    }
    
    if (('key' in e && e.key === 'Enter') || e.type === 'blur') {
      if (newName.trim() && creating) {
        if (creating.type === 'file') {
          onCreateFile(newName.trim(), creating.parentId);
        } else {
          onCreateFolder(newName.trim(), creating.parentId);
        }
      }
      setCreating(null);
      setNewName('');
    }
  };

  const handleRenameSubmit = (e: React.KeyboardEvent | React.FocusEvent) => {
    if ('key' in e && e.key === 'Escape') {
      setRenamingId(null);
      setNewName('');
      return;
    }

    if (('key' in e && e.key === 'Enter') || e.type === 'blur') {
      if (newName.trim() && renamingId) {
        onRenameFile(renamingId, newName.trim());
      }
      setRenamingId(null);
      setNewName('');
    }
  };

  const handleContextMenu = (e: React.MouseEvent, file: FileNode) => {
    e.preventDefault();
    setContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      file
    });
  };

  const getParentIdForSelection = () => {
    const activeFile = files.find(f => f.id === activeFileId);
    if (!activeFile) return null;
    return activeFile.type === 'folder' ? activeFile.id : activeFile.parentId;
  };

  const handleCopyPath = (file: FileNode) => {
    let path = file.name;
    let current = file;
    while (current.parentId) {
      const parent = files.find(f => f.id === current.parentId);
      if (parent) {
        path = `${parent.name}/${path}`;
        current = parent;
      } else {
        break;
      }
    }
    navigator.clipboard.writeText(path);
  };

  const renderTree = (parentId: string | null, depth: number = 0) => {
    const children = files.filter(f => f.parentId === parentId)
      .sort((a, b) => {
        if (a.type === 'folder' && b.type !== 'folder') return -1;
        if (a.type !== 'folder' && b.type === 'folder') return 1;
        return a.name.localeCompare(b.name);
      });
    
    const treeItems = children.map(file => {
      const isFolder = file.type === 'folder';
      const isActive = activeFileId === file.id;
      const isModified = file.gitStatus === 'modified' || file.gitStatus === 'staged';
      const isRenaming = renamingId === file.id;

      return (
        <div key={file.id}>
          {isRenaming ? (
            <div 
              className="flex items-center px-4 py-1"
              style={{ paddingLeft: `${(depth * 12) + 16}px` }}
            >
              <FileIcon type={file.type} className="mr-2 opacity-50" size={14} />
              <input
                ref={renameInputRef}
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={handleRenameSubmit}
                onBlur={handleRenameSubmit}
                className="bg-[var(--bg-input)] border border-[var(--accent)] outline-none text-xs text-[var(--fg-sidebar)] px-1 py-0.5 w-full rounded-sm"
              />
            </div>
          ) : (
            <div
              onClick={() => onFileClick(file)}
              onContextMenu={(e) => handleContextMenu(e, file)}
              className={`
                flex items-center px-4 py-1 cursor-pointer transition-colors group
                ${isActive ? 'bg-[var(--bg-selection)] text-white' : 'hover:bg-[var(--bg-list-hover)]'}
              `}
              style={{ paddingLeft: `${(depth * 12) + 16}px` }}
            >
              {isFolder ? (
                file.isOpen ? <ChevronDown size={14} className="mr-1 text-[var(--fg-tabs)]" /> : <ChevronRight size={14} className="mr-1 text-[var(--fg-tabs)]" />
              ) : (
                <FileIcon type={file.type} className="mr-2" size={14} />
              )}
              <span className={`text-xs flex-1 truncate ${isModified ? 'text-[var(--warning)]' : 'text-[var(--fg-sidebar)]'} ${isActive ? 'text-white' : ''}`}>
                {file.name}
              </span>
              {!isFolder && file.gitStatus !== 'none' && (
                <span className={`text-[10px] font-bold ml-2 ${file.gitStatus === 'staged' ? 'text-[var(--success)]' : 'text-[var(--warning)]'}`}>
                  {file.gitStatus === 'staged' ? 'S' : 'M'}
                </span>
              )}
            </div>
          )}
          {isFolder && file.isOpen && (
            <>
              {renderTree(file.id, depth + 1)}
              {creating?.parentId === file.id && renderNewInput(depth + 1)}
            </>
          )}
        </div>
      );
    });

    return treeItems;
  };

  const renderNewInput = (depth: number) => (
    <div 
      className="flex items-center px-4 py-1"
      style={{ paddingLeft: `${(depth * 12) + 16}px` }}
    >
      {creating?.type === 'folder' ? (
        <ChevronRight size={14} className="mr-1 text-[var(--fg-tabs)]" />
      ) : (
        <Code2 size={14} className="mr-2 text-[var(--fg-tabs)]" />
      )}
      <input
        ref={inputRef}
        type="text"
        value={newName}
        onChange={(e) => setNewName(e.target.value)}
        onKeyDown={handleCreateSubmit}
        onBlur={handleCreateSubmit}
        className="bg-[var(--bg-input)] border border-[var(--accent)] outline-none text-xs text-[var(--fg-sidebar)] px-1 py-0.5 w-full rounded-sm"
        placeholder={creating?.type === 'file' ? 'filename.js' : 'folder name'}
      />
    </div>
  );

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-[var(--bg-sidebar)] select-none theme-transition">
      {contextMenu.visible && contextMenu.file && (
        <ExplorerContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          file={contextMenu.file}
          onClose={() => setContextMenu(prev => ({ ...prev, visible: false }))}
          onNewFile={(parentId) => setCreating({ type: 'file', parentId })}
          onNewFolder={(parentId) => setCreating({ type: 'folder', parentId })}
          onRename={(fileId) => setRenamingId(fileId)}
          onDelete={onDeleteFile}
          onDuplicate={onDuplicateFile}
          onCopyPath={handleCopyPath}
        />
      )}

      <div className="flex items-center justify-between px-4 py-2 text-[11px] uppercase font-bold text-[var(--fg-tabs)] tracking-wider">
        <span>Explorer</span>
        <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => setCreating({ type: 'file', parentId: getParentIdForSelection() })}
            className="hover:bg-black/10 p-1 rounded transition-colors"
            title="New File"
          >
            <FilePlus size={14} />
          </button>
          <button 
            onClick={() => setCreating({ type: 'folder', parentId: getParentIdForSelection() })}
            className="hover:bg-black/10 p-1 rounded transition-colors"
            title="New Folder"
          >
            <FolderPlus size={14} />
          </button>
          <button 
            onClick={onDownloadProject}
            className="hover:bg-black/10 p-1 rounded transition-colors"
            title="Download Project (ZIP)"
          >
            <Download size={14} />
          </button>
        </div>
      </div>
      <div className="mt-1 group">
        <div className="flex items-center px-4 py-0.5 bg-[var(--bg-selection)] bg-opacity-10 text-[11px] font-bold uppercase text-[var(--fg-sidebar)] cursor-pointer">
          <ChevronDown size={14} className="mr-1" />
          <span>PROJECT-ROOT</span>
          <div className="ml-auto flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
             <button onClick={() => setCreating({ type: 'file', parentId: null })}><FilePlus size={12} /></button>
             <button onClick={() => setCreating({ type: 'folder', parentId: null })}><FolderPlus size={12} /></button>
          </div>
        </div>
        <div className="mt-1">
          {renderTree(null)}
          {creating?.parentId === null && renderNewInput(0)}
        </div>
      </div>
    </div>
  );
};

export default Explorer;