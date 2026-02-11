import React from 'react';
import { 
  ChevronDown, 
  ChevronRight, 
  ChevronUp, 
  X, 
  CaseSensitive, 
  Regex, 
  Type, 
  Replace, 
  ReplaceAll 
} from 'lucide-react';
import { SearchState } from '../types';

interface SearchWidgetProps {
  state: SearchState;
  setState: React.Dispatch<React.SetStateAction<SearchState>>;
  onReplace: (all: boolean) => void;
}

const SearchWidget: React.FC<SearchWidgetProps> = ({ state, setState, onReplace }) => {
  const toggleReplace = () => setState(prev => ({ ...prev, showReplace: !prev.showReplace }));
  const close = () => setState(prev => ({ ...prev, isOpen: false }));

  const updateOption = (option: 'caseSensitive' | 'useRegex' | 'wholeWord') => {
    setState(prev => ({
      ...prev,
      options: { ...prev.options, [option]: !prev.options[option] }
    }));
  };

  return (
    <div className="absolute top-0 right-8 z-50 bg-[var(--bg-sidebar)] border border-[var(--border)] shadow-xl w-80 p-2 flex flex-col space-y-1 animate-in fade-in slide-in-from-top-1">
      <div className="flex items-start space-x-1">
        <button 
          onClick={toggleReplace}
          className="p-1 hover:bg-black/10 rounded text-[var(--fg-tabs)]"
        >
          {state.showReplace ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        </button>
        
        <div className="flex-1 flex flex-col space-y-1">
          <div className="flex items-center bg-[var(--bg-input)] border border-[var(--border)] rounded overflow-hidden px-1 focus-within:border-[var(--accent)]">
            <input 
              autoFocus
              value={state.find}
              onChange={(e) => setState(prev => ({ ...prev, find: e.target.value }))}
              placeholder="Find"
              className="flex-1 bg-transparent border-none outline-none text-xs text-[var(--fg-input)] p-1"
            />
            <div className="flex items-center space-x-1">
              <button 
                onClick={() => updateOption('caseSensitive')}
                className={`p-1 rounded ${state.options.caseSensitive ? 'bg-[var(--accent)] text-white' : 'hover:bg-black/10 text-[var(--fg-tabs)]'}`}
                title="Match Case"
              >
                <CaseSensitive size={14} />
              </button>
              <button 
                onClick={() => updateOption('wholeWord')}
                className={`p-1 rounded ${state.options.wholeWord ? 'bg-[var(--accent)] text-white' : 'hover:bg-black/10 text-[var(--fg-tabs)]'}`}
                title="Match Whole Word"
              >
                <Type size={14} />
              </button>
              <button 
                onClick={() => updateOption('useRegex')}
                className={`p-1 rounded ${state.options.useRegex ? 'bg-[var(--accent)] text-white' : 'hover:bg-black/10 text-[var(--fg-tabs)]'}`}
                title="Use Regular Expression"
              >
                <Regex size={14} />
              </button>
            </div>
          </div>

          {state.showReplace && (
            <div className="flex items-center bg-[var(--bg-input)] border border-[var(--border)] rounded overflow-hidden px-1 focus-within:border-[var(--accent)]">
              <input 
                value={state.replace}
                onChange={(e) => setState(prev => ({ ...prev, replace: e.target.value }))}
                placeholder="Replace"
                className="flex-1 bg-transparent border-none outline-none text-xs text-[var(--fg-input)] p-1"
              />
              <div className="flex items-center space-x-1">
                <button 
                  onClick={() => onReplace(false)}
                  className="p-1 hover:bg-black/10 rounded text-[var(--fg-tabs)]"
                  title="Replace"
                >
                  <Replace size={14} />
                </button>
                <button 
                  onClick={() => onReplace(true)}
                  className="p-1 hover:bg-black/10 rounded text-[var(--fg-tabs)]"
                  title="Replace All"
                >
                  <ReplaceAll size={14} />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center space-y-1">
           <div className="text-[10px] text-[var(--fg-tabs)] py-1 min-w-[3rem] text-center">
             {state.matches > 0 ? `${state.currentIndex + 1} of ${state.matches}` : 'No results'}
           </div>
           <div className="flex">
             <button 
               onClick={() => setState(prev => ({ ...prev, currentIndex: (prev.currentIndex - 1 + prev.matches) % (prev.matches || 1) }))}
               className="p-1 hover:bg-black/10 rounded text-[var(--fg-tabs)]"
             >
               <ChevronUp size={14} />
             </button>
             <button 
               onClick={() => setState(prev => ({ ...prev, currentIndex: (prev.currentIndex + 1) % (prev.matches || 1) }))}
               className="p-1 hover:bg-black/10 rounded text-[var(--fg-tabs)]"
             >
               <ChevronDown size={14} />
             </button>
             <button 
               onClick={close}
               className="p-1 hover:bg-black/10 rounded text-[var(--fg-tabs)]"
             >
               <X size={14} />
             </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SearchWidget;