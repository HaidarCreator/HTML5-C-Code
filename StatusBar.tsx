import React from 'react';
import { GitBranch, Terminal as TerminalIcon, Bell, Check, CloudUpload, RefreshCw, Save, HardDrive, History, Loader2, Plus } from 'lucide-react';
import { FileNode } from '../types';

interface StatusBarProps {
  activeFile?: FileNode;
  onToggleTerminal: () => void;
  onNewTerminal: () => void;
  pendingCommits: number;
  isPushing: boolean;
  onPush: () => void;
  isFormatting?: boolean;
  onFormat?: () => void;
  currentBranch?: string;
  onSwitchBranch?: () => void;
  autoSaveStatus?: 'saved' | 'saving' | 'modified' | 'disabled';
  showBlame: boolean;
  onToggleBlame: () => void;
}

const StatusBar: React.FC<StatusBarProps> = ({ 
  activeFile, 
  onToggleTerminal, 
  onNewTerminal,
  pendingCommits, 
  isPushing, 
  onPush,
  isFormatting = false,
  onFormat,
  currentBranch = 'main',
  onSwitchBranch,
  autoSaveStatus = 'saved',
  showBlame,
  onToggleBlame
}) => {
  const getAutoSaveLabel = () => {
    switch (autoSaveStatus) {
      case 'saving': return { text: 'Saving...', icon: <RefreshCw size={12} className="animate-spin" />, color: 'text-white' };
      case 'modified': return { text: 'Modified', icon: <Edit2Icon size={12} />, color: 'text-yellow-200' };
      case 'disabled': return { text: 'Auto-save disabled', icon: <Save size={12} className="opacity-50" />, color: 'text-white/60' };
      default: return { text: 'Saved', icon: <HardDrive size={12} />, color: 'text-white' };
    }
  };

  const autoSaveInfo = getAutoSaveLabel();

  return (
    <div className="h-6 bg-[var(--bg-statusbar)] text-[var(--fg-statusbar)] flex items-center justify-between px-3 text-[11px] select-none theme-transition">
      <div className="flex items-center h-full">
        <div 
          onClick={onSwitchBranch}
          className="flex items-center px-2 hover:bg-white/10 h-full cursor-pointer transition-colors"
          title="Switch Branch"
        >
          <GitBranch size={12} className="mr-1" />
          <span>{currentBranch}*</span>
        </div>
        
        {pendingCommits > 0 && (
          <div 
            onClick={onPush}
            className={`flex items-center px-2 hover:bg-white/10 h-full cursor-pointer transition-colors space-x-1 ${isPushing ? 'opacity-70' : ''}`}
          >
            {isPushing ? (
              <RefreshCw size={12} className="animate-spin" />
            ) : (
              <CloudUpload size={12} />
            )}
            <span>{pendingCommits}</span>
          </div>
        )}

        <div 
          onClick={onToggleBlame}
          className={`flex items-center px-2 hover:bg-white/10 h-full cursor-pointer transition-colors ${showBlame ? 'bg-white/20' : ''}`}
          title="Toggle Git Blame"
        >
          <History size={12} className="mr-1" />
          <span>Blame</span>
        </div>

        <div className="flex items-center px-2 hover:bg-white/10 h-full cursor-pointer transition-colors" onClick={onToggleTerminal}>
          <TerminalIcon size={12} className="mr-1" />
          <span>Terminal</span>
        </div>

        <button 
          onClick={(e) => { e.stopPropagation(); onNewTerminal(); }}
          className="flex items-center px-2 hover:bg-white/10 h-full cursor-pointer transition-colors group border-l border-white/10"
          title="New Terminal"
        >
          <Plus size={12} className="group-hover:scale-110 transition-transform" />
        </button>
      </div>

      <div className="flex items-center h-full">
        <div className={`flex items-center px-2 h-full space-x-1.5 border-x border-white/10 ${autoSaveInfo.color}`}>
          {autoSaveInfo.icon}
          <span>{autoSaveInfo.text}</span>
        </div>

        <div className="px-2 border-r border-white/10 h-full flex items-center">Ln 1, Col 1</div>
        <div className="px-2 border-r border-white/10 h-full flex items-center">Spaces: 2</div>
        <div className="px-2 border-r border-white/10 h-full flex items-center">UTF-8</div>
        
        <div className="flex items-center px-2 hover:bg-white/10 h-full cursor-pointer transition-colors border-r border-white/10">
          {activeFile ? (
            <span className="capitalize">{activeFile.type}</span>
          ) : (
            <span>Plain Text</span>
          )}
        </div>

        <div 
          onClick={onFormat}
          className={`flex items-center px-2 hover:bg-white/10 h-full cursor-pointer transition-colors border-r border-white/10 ${isFormatting ? 'bg-white/10' : ''}`}
          title="Format Document (Shift+Alt+F)"
        >
          {isFormatting ? (
            <Loader2 size={12} className="mr-1 animate-spin" />
          ) : (
            <Check size={12} className="mr-1" />
          )}
          <span>{isFormatting ? 'Formatting...' : 'Prettier'}</span>
        </div>
        
        <div className="px-2 hover:bg-white/10 h-full cursor-pointer flex items-center">
          <Bell size={12} />
        </div>
      </div>
    </div>
  );
};

const Edit2Icon = ({ size, className }: { size: number, className?: string }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
  </svg>
);

export default StatusBar;