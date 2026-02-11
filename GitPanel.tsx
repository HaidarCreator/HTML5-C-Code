
import React, { useState } from 'react';
import { 
  Check, 
  Plus, 
  Minus, 
  RotateCcw, 
  MoreHorizontal, 
  ChevronRight, 
  ChevronDown, 
  GitBranch, 
  GitMerge, 
  Undo2, 
  ArrowRightLeft,
  GitPullRequest
} from 'lucide-react';
import { FileNode, Commit } from '../types';
import { FileIcon } from '../App';

interface GitPanelProps {
  files: FileNode[];
  onAction: (fileId: string, action: 'stage' | 'unstage' | 'revert') => void;
  onCommit: (message: string) => void;
  onPush: () => void;
  onFileClick: (file: FileNode) => void;
  pendingCommits: number;
  isPushing: boolean;
  branches?: string[];
  currentBranch?: string;
  onSwitchBranch?: (name: string) => void;
  onCreateBranch?: () => void;
  onMergeBranch?: (name: string) => void;
  onRebaseBranch?: (name: string) => void;
  commitHistory?: Commit[];
  onRevertCommit?: (hash: string) => void;
}

const GitPanel: React.FC<GitPanelProps> = ({ 
  files, 
  onAction, 
  onCommit, 
  onPush,
  onFileClick, 
  pendingCommits,
  isPushing,
  branches = ['main'],
  currentBranch = 'main',
  onSwitchBranch,
  onCreateBranch,
  onMergeBranch,
  onRebaseBranch,
  commitHistory = [],
  onRevertCommit
}) => {
  const [commitMessage, setCommitMessage] = useState('');
  const [showChanges, setShowChanges] = useState(true);
  const [showStaged, setShowStaged] = useState(true);
  const [showBranches, setShowBranches] = useState(false);
  const [showHistory, setShowHistory] = useState(true);

  const modifiedFiles = files.filter(f => f.gitStatus === 'modified' || f.gitStatus === 'conflict');
  const stagedFiles = files.filter(f => f.gitStatus === 'staged');

  const handleCommit = () => {
    if (!commitMessage.trim() || stagedFiles.length === 0) return;
    onCommit(commitMessage);
    setCommitMessage('');
  };

  const renderFileList = (fileList: FileNode[], isStaged: boolean) => {
    return fileList.map(file => (
      <div 
        key={file.id}
        className="group flex items-center px-4 py-1 hover:bg-[var(--bg-list-hover)] cursor-pointer text-xs"
        onClick={() => onFileClick(file)}
      >
        <FileIcon type={file.type} size={14} className="mr-2" />
        <span className="flex-1 truncate text-[var(--fg-sidebar)]">{file.name}</span>
        <div className="hidden group-hover:flex items-center space-x-1 pr-1">
          {isStaged ? (
            <button 
              onClick={(e) => { e.stopPropagation(); onAction(file.id, 'unstage'); }}
              className="p-1 hover:bg-black/10 rounded text-[var(--fg-tabs)]" title="Unstage Changes"
            >
              <Minus size={14} />
            </button>
          ) : (
            <>
              <button 
                onClick={(e) => { e.stopPropagation(); onAction(file.id, 'revert'); }}
                className="p-1 hover:bg-black/10 rounded text-[var(--fg-tabs)]" title="Discard Changes"
              >
                <RotateCcw size={14} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onAction(file.id, 'stage'); }}
                className="p-1 hover:bg-black/10 rounded text-[var(--fg-tabs)]" title="Stage Changes"
              >
                <Plus size={14} />
              </button>
            </>
          )}
        </div>
        <span className={`ml-2 font-bold ${file.gitStatus === 'conflict' ? 'text-[var(--error)]' : isStaged ? 'text-[var(--success)]' : 'text-[var(--warning)]'}`}>
          {file.gitStatus === 'conflict' ? 'C' : isStaged ? 'S' : 'M'}
        </span>
      </div>
    ));
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-[var(--bg-sidebar)] theme-transition">
      <div className="flex items-center justify-between px-4 py-2 text-[11px] uppercase font-bold text-[var(--fg-tabs)] tracking-wider border-b border-[var(--border)]">
        <span>Source Control</span>
        <div className="flex items-center space-x-2 text-[var(--fg-tabs)]">
          <button 
            onClick={onPush} 
            className={`hover:text-white transition-colors ${isPushing ? 'animate-spin' : ''}`} 
            title="Push Changes"
          >
            <GitPullRequest size={14} />
          </button>
          <button className="hover:text-white transition-colors" title="Commit Staged"><Check size={14} /></button>
          <button className="hover:text-white transition-colors" title="Options"><MoreHorizontal size={14} /></button>
        </div>
      </div>

      <div className="p-3">
        <div className="flex items-center bg-[var(--bg-input)] rounded-md p-1 border border-[var(--border)] focus-within:ring-1 focus-within:ring-[var(--accent)]">
          <textarea
            value={commitMessage}
            onChange={(e) => setCommitMessage(e.target.value)}
            placeholder="Message (Ctrl+Enter to commit)"
            className="flex-1 bg-transparent border-none outline-none text-xs px-2 py-1 text-[var(--fg-input)] resize-none h-16"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                handleCommit();
              }
            }}
          />
        </div>
        <button 
          onClick={handleCommit}
          disabled={stagedFiles.length === 0 || !commitMessage.trim()}
          className={`w-full mt-2 py-1.5 rounded text-xs font-bold transition-all ${
            stagedFiles.length > 0 && commitMessage.trim() 
              ? 'bg-[var(--accent)] text-white hover:opacity-90' 
              : 'bg-[var(--bg-input)] text-[var(--fg-tabs)] cursor-not-allowed border border-[var(--border)]'
          }`}
        >
          Commit
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Branches */}
        <div>
          <div 
            className="flex items-center px-2 py-1 bg-[var(--bg-list-active)]/30 cursor-pointer hover:bg-[var(--bg-list-hover)] border-y border-[var(--border)]/30"
            onClick={() => setShowBranches(!showBranches)}
          >
            {showBranches ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span className="text-[11px] font-bold uppercase ml-1 flex-1 text-[var(--fg-sidebar)]">Branches</span>
            <div className="flex items-center space-x-1 pr-1 text-[var(--fg-tabs)]">
              <button 
                onClick={(e) => { e.stopPropagation(); onCreateBranch?.(); }}
                className="p-1 hover:bg-black/10 rounded" title="New Branch"
              >
                <Plus size={12} />
              </button>
            </div>
          </div>
          {showBranches && (
            <div className="py-1">
              {branches.map(branch => {
                const isCurrent = branch === currentBranch;
                return (
                  <div 
                    key={branch}
                    onClick={() => onSwitchBranch?.(branch)}
                    className={`group flex items-center px-4 py-1.5 cursor-pointer text-xs transition-colors ${isCurrent ? 'bg-[var(--bg-list-active)] text-[var(--accent)]' : 'hover:bg-[var(--bg-list-hover)] text-[var(--fg-sidebar)]'}`}
                  >
                    <GitBranch size={12} className="mr-2 opacity-70" />
                    <span className="flex-1 truncate">{branch}</span>
                    
                    {!isCurrent && (
                      <div className="hidden group-hover:flex items-center space-x-1">
                        <button 
                          onClick={(e) => { e.stopPropagation(); onMergeBranch?.(branch); }}
                          className="p-1 hover:bg-black/20 rounded text-[var(--fg-tabs)] hover:text-[var(--accent)]" 
                          title={`Merge '${branch}' into '${currentBranch}'`}
                        >
                          <GitMerge size={12} />
                        </button>
                        <button 
                          onClick={(e) => { e.stopPropagation(); onRebaseBranch?.(branch); }}
                          className="p-1 hover:bg-black/20 rounded text-[var(--fg-tabs)] hover:text-orange-400" 
                          title={`Rebase '${currentBranch}' onto '${branch}'`}
                        >
                          <ArrowRightLeft size={12} />
                        </button>
                      </div>
                    )}
                    
                    {isCurrent && <span className="text-[9px] uppercase font-bold text-[var(--accent)] ml-2 bg-[var(--accent)]/10 px-1 rounded">active</span>}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Staged Changes */}
        <div className="mt-1">
          <div 
            className="flex items-center px-2 py-1 bg-[var(--bg-list-active)]/30 cursor-pointer hover:bg-[var(--bg-list-hover)] border-y border-[var(--border)]/30"
            onClick={() => setShowStaged(!showStaged)}
          >
            {showStaged ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span className="text-[11px] font-bold uppercase ml-1 flex-1 text-[var(--fg-sidebar)]">Staged Changes</span>
            <span className="text-[10px] bg-[var(--bg-input)] text-[var(--fg-input)] border border-[var(--border)] px-1.5 rounded-full mr-1">{stagedFiles.length}</span>
          </div>
          {showStaged && (
            <div className="py-1">
              {stagedFiles.length > 0 ? renderFileList(stagedFiles, true) : (
                <div className="px-4 py-2 text-[10px] text-[var(--fg-tabs)] italic">No staged changes</div>
              )}
            </div>
          )}
        </div>

        {/* Changes */}
        <div className="mt-1">
          <div 
            className="flex items-center px-2 py-1 bg-[var(--bg-list-active)]/30 cursor-pointer hover:bg-[var(--bg-list-hover)] border-y border-[var(--border)]/30"
            onClick={() => setShowChanges(!showChanges)}
          >
            {showChanges ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span className="text-[11px] font-bold uppercase ml-1 flex-1 text-[var(--fg-sidebar)]">Changes</span>
            <span className="text-[10px] bg-[var(--bg-input)] text-[var(--fg-input)] border border-[var(--border)] px-1.5 rounded-full mr-1">{modifiedFiles.length}</span>
          </div>
          {showChanges && (
            <div className="py-1">
              {modifiedFiles.length > 0 ? renderFileList(modifiedFiles, false) : (
                <div className="px-4 py-2 text-[10px] text-[var(--fg-tabs)] italic">No changes detected</div>
              )}
            </div>
          )}
        </div>

        {/* Commit History */}
        <div className="mt-1 border-t border-[var(--border)]/20">
          <div 
            className="flex items-center px-2 py-1 bg-[var(--bg-list-active)]/30 cursor-pointer hover:bg-[var(--bg-list-hover)] border-y border-[var(--border)]/30"
            onClick={() => setShowHistory(!showHistory)}
          >
            {showHistory ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
            <span className="text-[11px] font-bold uppercase ml-1 flex-1 text-[var(--fg-sidebar)]">History</span>
            <span className="text-[10px] bg-[var(--bg-input)] text-[var(--fg-input)] border border-[var(--border)] px-1.5 rounded-full mr-1">{commitHistory.length}</span>
          </div>
          {showHistory && (
            <div className="py-1">
              {commitHistory.length > 0 ? commitHistory.map(commit => (
                <div key={commit.hash} className="px-4 py-2 hover:bg-[var(--bg-list-hover)] border-b border-[var(--border)]/20 last:border-0 group transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[var(--accent)] font-mono">{commit.hash}</span>
                    <button 
                      onClick={() => onRevertCommit?.(commit.hash)}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-[var(--accent)] hover:text-white rounded transition-all"
                      title="Revert This Commit"
                    >
                      <Undo2 size={12} />
                    </button>
                  </div>
                  <div className="text-[10px] text-[var(--fg-sidebar)] truncate font-medium mt-0.5">{commit.message}</div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[9px] text-[var(--fg-tabs)]">{commit.timestamp}</span>
                    <span className="text-[9px] px-1 bg-[var(--bg-tabs)] text-[var(--fg-tabs)] rounded-sm border border-[var(--border)]/50">{commit.branch}</span>
                  </div>
                </div>
              )) : (
                <div className="px-4 py-2 text-[10px] text-[var(--fg-tabs)] italic">No commit history</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GitPanel;
