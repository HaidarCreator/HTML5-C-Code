
import React, { useRef, useEffect } from 'react';
import { Tag, Key, Settings, Zap, Braces } from 'lucide-react';
import { Suggestion, AutocompleteState } from '../types';

interface AutocompleteWidgetProps {
  state: AutocompleteState;
  onSelect: (suggestion: Suggestion) => void;
  onClose: () => void;
}

const AutocompleteWidget: React.FC<AutocompleteWidgetProps> = ({ state, onSelect, onClose }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const activeItem = scrollRef.current?.children[state.selectedIndex] as HTMLElement;
    if (activeItem) {
      activeItem.scrollIntoView({ block: 'nearest' });
    }
  }, [state.selectedIndex]);

  if (!state.visible || state.filteredSuggestions.length === 0) return null;

  const getIcon = (type: Suggestion['type']) => {
    switch (type) {
      case 'tag': return <Tag size={12} className="text-orange-500" />;
      case 'keyword': return <Key size={12} className="text-blue-400" />;
      case 'property': return <Settings size={12} className="text-purple-400" />;
      case 'snippet': return <Zap size={12} className="text-yellow-400" />;
      case 'variable': return <Braces size={12} className="text-green-400" />;
    }
  };

  return (
    <div 
      className="fixed z-[300] w-64 bg-[var(--bg-sidebar)] border border-[var(--border)] shadow-2xl rounded overflow-hidden flex flex-col theme-transition animate-in fade-in zoom-in-95 duration-75"
      style={{ left: state.x, top: state.y }}
    >
      <div 
        ref={scrollRef}
        className="max-h-48 overflow-y-auto py-1"
      >
        {state.filteredSuggestions.map((suggestion, index) => (
          <div
            key={suggestion.label + index}
            onClick={() => onSelect(suggestion)}
            className={`
              flex items-center px-2 py-1 cursor-pointer text-xs
              ${index === state.selectedIndex ? 'bg-[var(--bg-selection)] text-white' : 'text-[var(--fg-sidebar)] hover:bg-[var(--bg-list-hover)]'}
            `}
          >
            <span className="mr-2 opacity-80">{getIcon(suggestion.type)}</span>
            <span className="flex-1 truncate font-medium">{suggestion.label}</span>
            {suggestion.detail && (
              <span className={`ml-2 text-[10px] opacity-50 italic truncate ${index === state.selectedIndex ? 'text-white' : ''}`}>
                {suggestion.detail}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="bg-[var(--bg-list-active)] px-2 py-1 border-t border-[var(--border)] flex justify-between items-center text-[9px] text-[var(--fg-tabs)] uppercase font-bold tracking-tighter">
        <span>Tab/Enter to insert</span>
        <span>{state.filteredSuggestions.length} results</span>
      </div>
    </div>
  );
};

export default AutocompleteWidget;
