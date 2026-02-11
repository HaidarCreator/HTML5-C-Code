import React, { useMemo } from 'react';
import { Play, Square, ArrowRight, ChevronDown, ChevronRight, Bug, Dot } from 'lucide-react';
import { FileNode, DebugState } from '../types';

interface DebugPanelProps {
  files: FileNode[];
  debugState: DebugState;
  onStart: () => void;
  onStop: () => void;
  onContinue: () => void;
  onStep: () => void;
}

const DebugPanel: React.FC<DebugPanelProps> = ({ files, debugState, onStart, onStop, onContinue, onStep }) => {
  const activeFile = useMemo(() => files.find(f => f.id === debugState.activeFileId), [files, debugState.activeFileId]);
  
  const mockVariables = useMemo(() => {
    if (!activeFile) return [];
    const vars: { name: string, value: string }[] = [];
    const content = activeFile.content;
    const regex = /(?:const|let|var)\s+(\w+)\s*=\s*([^;]+)/g;
    let match;
    while ((match = regex.exec(content)) !== null) {
      vars.push({ name: match[1], value: match[2].trim() });
    }
    return vars;
  }, [activeFile?.content]);

  const breakpointsCount = files.reduce((acc, f) => acc + (f.breakpoints?.length || 0), 0);

  return (
    <div className="flex flex-col h-full bg-[var(--bg-sidebar)]">
      <div className="flex items-center px-4 py-2 border-b border-[var(--border)] justify-between">
        <div className="flex items-center space-x-2">
           <Bug size={14} className="text-orange-500" />
           <span className="text-xs font-bold uppercase tracking-wider text-[var(--fg-sidebar)]">Run and Debug</span>
        </div>
      </div>

      <div className="p-3 border-b border-[var(--border)]">
        {!debugState.isActive ? (
          <button 
            onClick={onStart}
            className="w-full py-1.5 bg-[var(--accent)] hover:opacity-90 text-white text-xs font-bold rounded flex items-center justify-center space-x-2 transition-opacity"
          >
            <Play size={14} />
            <span>Start Debugging</span>
          </button>
        ) : (
          <div className="flex items-center space-x-1">
            <button onClick={onContinue} className="flex-1 py-1.5 bg-[var(--bg-input)] hover:bg-[var(--bg-list-hover)] text-[var(--fg-input)] text-[10px] rounded flex flex-col items-center">
              <Play size={12} className="text-[var(--success)] mb-1" />
              Continue
            </button>
            <button onClick={onStep} className="flex-1 py-1.5 bg-[var(--bg-input)] hover:bg-[var(--bg-list-hover)] text-[var(--fg-input)] text-[10px] rounded flex flex-col items-center">
              <ArrowRight size={12} className="text-[var(--accent)] mb-1" />
              Step Over
            </button>
            <button onClick={onStop} className="flex-1 py-1.5 bg-[var(--bg-input)] hover:bg-[var(--bg-list-hover)] text-[var(--fg-input)] text-[10px] rounded flex flex-col items-center">
              <Square size={12} className="text-[var(--error)] mb-1" />
              Stop
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Variables Section */}
        <div className="border-b border-[var(--border)]">
          <div className="flex items-center px-2 py-1 bg-[var(--bg-list-active)]/50 text-[11px] font-bold uppercase cursor-default">
            <ChevronDown size={14} className="mr-1" />
            <span>Variables</span>
          </div>
          <div className="px-4 py-2 space-y-1">
            {mockVariables.length > 0 ? mockVariables.map((v, i) => (
              <div key={i} className="text-[11px] flex truncate">
                <span className="text-blue-400 mr-1">{v.name}:</span>
                <span className="text-[var(--fg-tabs)]">{v.value}</span>
              </div>
            )) : <div className="text-[11px] text-[var(--fg-tabs)] italic">No local variables</div>}
          </div>
        </div>

        {/* Call Stack Section */}
        <div className="border-b border-[var(--border)]">
          <div className="flex items-center px-2 py-1 bg-[var(--bg-list-active)]/50 text-[11px] font-bold uppercase cursor-default">
            <ChevronDown size={14} className="mr-1" />
            <span>Call Stack</span>
          </div>
          <div className="px-4 py-2">
            {debugState.isActive ? (
              <div className="text-[11px] flex items-center text-blue-400">
                <ChevronRight size={12} className="mr-1" />
                <span>(anonymous function) [Line {debugState.currentLine}]</span>
              </div>
            ) : <div className="text-[11px] text-[var(--fg-tabs)] italic">Not running</div>}
          </div>
        </div>

        {/* Breakpoints Section */}
        <div>
          <div className="flex items-center px-2 py-1 bg-[var(--bg-list-active)]/50 text-[11px] font-bold uppercase cursor-default">
            <ChevronDown size={14} className="mr-1" />
            <span>Breakpoints</span>
            <span className="ml-auto text-[10px] bg-[var(--bg-input)] px-1.5 rounded-full">{breakpointsCount}</span>
          </div>
          <div className="px-2 py-1 space-y-1">
            {files.map(f => (f.breakpoints || []).map(l => (
              <div key={`${f.id}-${l}`} className="flex items-center space-x-2 text-[11px] hover:bg-[var(--bg-list-hover)] p-1 rounded group cursor-pointer">
                <Dot size={20} className="text-red-600 -ml-1" />
                <span className="text-[var(--fg-sidebar)] truncate flex-1">{f.name}</span>
                <span className="text-[var(--fg-tabs)]">line {l}</span>
              </div>
            )))}
            {breakpointsCount === 0 && <div className="px-4 py-2 text-[11px] text-[var(--fg-tabs)] italic">No breakpoints set</div>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DebugPanel;