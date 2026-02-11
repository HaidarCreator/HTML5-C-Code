
import React, { useState, useEffect, useRef } from 'react';
import { Command } from '../types';
import { Search } from 'lucide-react';

interface CommandPaletteProps {
  commands: Command[];
  isOpen: boolean;
  onClose: () => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({ commands, isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const filteredCommands = commands.filter(cmd => 
    cmd.label.toLowerCase().includes(query.toLowerCase()) ||
    (cmd.category && cmd.category.toLowerCase().includes(query.toLowerCase()))
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    // Reset selection when filtering
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % (filteredCommands.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + (filteredCommands.length || 1)) % (filteredCommands.length || 1));
    } else if (e.key === 'Enter') {
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
        onClose();
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] px-4 bg-black/40 backdrop-blur-[1px]">
      <div 
        className="w-full max-w-2xl bg-[var(--bg-sidebar)] border border-[var(--border)] shadow-2xl rounded-lg overflow-hidden flex flex-col theme-transition"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center px-4 bg-[var(--bg-sidebar)] border-b border-[var(--border)]">
          <Search size={16} className="text-[var(--fg-tabs)] mr-3" />
          <input
            ref={inputRef}
            type="text"
            className="w-full bg-transparent border-none outline-none py-3 text-sm text-[var(--fg-editor)] placeholder:text-[var(--fg-tabs)]/50"
            placeholder="Type a command or search..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        <div 
          ref={listRef}
          className="max-h-[400px] overflow-y-auto p-1 bg-[var(--bg-editor)]"
          role="listbox"
        >
          {filteredCommands.length > 0 ? (
            filteredCommands.map((cmd, index) => {
              const isActive = index === selectedIndex;
              return (
                <div
                  key={cmd.id}
                  className={`
                    flex items-center justify-between px-3 py-1.5 rounded cursor-pointer text-xs
                    ${isActive ? 'bg-[var(--bg-selection)] text-white' : 'text-[var(--fg-editor)] hover:bg-[var(--bg-list-hover)]'}
                  `}
                  onMouseMove={() => setSelectedIndex(index)}
                  onClick={() => {
                    cmd.action();
                    onClose();
                  }}
                  role="option"
                  aria-selected={isActive}
                >
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {cmd.category && <span className="opacity-60 mr-1">{cmd.category}:</span>}
                      {cmd.label}
                    </span>
                  </div>
                  {cmd.shortcut && (
                    <span className={`font-mono text-[10px] ${isActive ? 'text-white/80' : 'text-[var(--fg-tabs)]'}`}>
                      {cmd.shortcut}
                    </span>
                  )}
                </div>
              );
            })
          ) : (
            <div className="px-4 py-3 text-xs text-[var(--fg-tabs)] text-center italic">
              No matching commands
            </div>
          )}
        </div>

        <div className="px-4 py-2 bg-[var(--bg-sidebar)] border-t border-[var(--border)] text-[10px] text-[var(--fg-tabs)] flex justify-between">
          <span>Use arrows to navigate, enter to select</span>
          <span>Esc to dismiss</span>
        </div>
      </div>
      <div className="absolute inset-0 -z-10" onClick={onClose} />
    </div>
  );
};

export default CommandPalette;
