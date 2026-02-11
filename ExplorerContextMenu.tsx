
import React, { useEffect, useRef } from 'react';
import { 
  FilePlus, 
  FolderPlus, 
  Edit2, 
  Trash2, 
  Copy, 
  Clipboard, 
  Link
} from 'lucide-react';
import { FileNode } from '../types';

interface ExplorerContextMenuProps {
  x: number;
  y: number;
  file: FileNode;
  onClose: () => void;
  onNewFile: (parentId: string | null) => void;
  onNewFolder: (parentId: string | null) => void;
  onRename: (fileId: string) => void;
  onDelete: (fileId: string) => void;
  onDuplicate: (file: FileNode) => void;
  onCopyPath: (file: FileNode) => void;
}

const ExplorerContextMenu: React.FC<ExplorerContextMenuProps> = ({ 
  x, y, file, onClose, onNewFile, onNewFolder, onRename, onDelete, onDuplicate, onCopyPath 
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const isFolder = file.type === 'folder';

  return (
    <div
      ref={menuRef}
      className="fixed z-[500] w-56 bg-[var(--bg-sidebar)] border border-[var(--border)] shadow-2xl rounded-md py-1 animate-in fade-in zoom-in-95 duration-100 theme-transition"
      style={{ left: x, top: y }}
    >
      {isFolder && (
        <>
          <button
            onClick={() => { onNewFile(file.id); onClose(); }}
            className="w-full flex items-center px-3 py-1.5 text-xs text-[var(--fg-sidebar)] hover:bg-[var(--bg-list-hover)] transition-colors text-left"
          >
            <FilePlus size={14} className="mr-3 opacity-70" />
            <span>New File</span>
          </button>
          <button
            onClick={() => { onNewFolder(file.id); onClose(); }}
            className="w-full flex items-center px-3 py-1.5 text-xs text-[var(--fg-sidebar)] hover:bg-[var(--bg-list-hover)] transition-colors text-left"
          >
            <FolderPlus size={14} className="mr-3 opacity-70" />
            <span>New Folder</span>
          </button>
          <div className="h-px bg-[var(--border)] my-1" />
        </>
      )}

      <button
        onClick={() => { onRename(file.id); onClose(); }}
        className="w-full flex items-center px-3 py-1.5 text-xs text-[var(--fg-sidebar)] hover:bg-[var(--bg-list-hover)] transition-colors text-left"
      >
        <Edit2 size={14} className="mr-3 opacity-70" />
        <span>Rename</span>
        <span className="ml-auto text-[10px] opacity-40">Enter</span>
      </button>

      <button
        onClick={() => { onDuplicate(file); onClose(); }}
        className="w-full flex items-center px-3 py-1.5 text-xs text-[var(--fg-sidebar)] hover:bg-[var(--bg-list-hover)] transition-colors text-left"
      >
        <Copy size={14} className="mr-3 opacity-70" />
        <span>Duplicate</span>
      </button>

      <div className="h-px bg-[var(--border)] my-1" />

      <button
        onClick={() => { onCopyPath(file); onClose(); }}
        className="w-full flex items-center px-3 py-1.5 text-xs text-[var(--fg-sidebar)] hover:bg-[var(--bg-list-hover)] transition-colors text-left"
      >
        <Link size={14} className="mr-3 opacity-70" />
        <span>Copy Path</span>
      </button>

      <div className="h-px bg-[var(--border)] my-1" />

      <button
        onClick={() => { onDelete(file.id); onClose(); }}
        className="w-full flex items-center px-3 py-1.5 text-xs text-[var(--error)] hover:bg-[var(--bg-list-hover)] transition-colors text-left"
      >
        <Trash2 size={14} className="mr-3 opacity-70" />
        <span>Delete</span>
        <span className="ml-auto text-[10px] opacity-40">Del</span>
      </button>
    </div>
  );
};

export default ExplorerContextMenu;
