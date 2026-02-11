import React, { useRef, useEffect, useState, useMemo } from 'react';
import { ErrorItem, SearchState, BlameInfo, GutterMenuState, CodeActionType, AutocompleteState, Suggestion, FoldRange } from '../types';
import GutterContextMenu from './GutterContextMenu';
import AutocompleteWidget from './AutocompleteWidget';
import { AlertCircle, ChevronDown, ChevronRight } from 'lucide-react';

interface EditorProps {
  content: string;
  language: string;
  onChange: (val: string) => void;
  onBlur?: () => void;
  errors?: ErrorItem[];
  searchState?: SearchState;
  setSearchState?: React.Dispatch<React.SetStateAction<SearchState>>;
  breakpoints?: number[];
  onToggleBreakpoint?: (line: number) => void;
  debugLine?: number | null;
  blame?: Record<number, BlameInfo>;
  showBlame?: boolean;
  onCodeAction?: (line: number, type: CodeActionType, error?: ErrorItem) => void;
}

const SUGGESTIONS: Record<string, Suggestion[]> = {
  javascript: [
    { label: 'console.log', insertText: 'console.log()', type: 'snippet', detail: 'Log to console' },
    { label: 'function', insertText: 'function name() {\n  \n}', type: 'keyword' },
    { label: 'const', insertText: 'const ', type: 'keyword' },
    { label: 'let', insertText: 'let ', type: 'keyword' },
    { label: 'return', insertText: 'return ', type: 'keyword' },
    { label: 'if', insertText: 'if (condition) {\n  \n}', type: 'keyword' },
  ],
  csharp: [
    { label: 'Console.WriteLine', insertText: 'Console.WriteLine("");', type: 'snippet', detail: 'Print to console' },
    { label: 'public class', insertText: 'public class Name \n{\n    \n}', type: 'keyword' },
    { label: 'using System', insertText: 'using System;', type: 'keyword' },
    { label: 'namespace', insertText: 'namespace Name \n{\n    \n}', type: 'keyword' },
    { label: 'static void Main', insertText: 'static void Main(string[] args)\n{\n    \n}', type: 'snippet' },
    { label: 'var', insertText: 'var ', type: 'keyword' },
  ],
  html: [
    { label: 'div', insertText: 'div>', type: 'tag', detail: 'HTML Division' },
    { label: 'span', insertText: 'span>', type: 'tag' },
    { label: 'script', insertText: 'script src="">', type: 'tag' },
    { label: 'link', insertText: 'link rel="stylesheet" href="">', type: 'tag' },
  ],
  css: [
    { label: 'background-color', insertText: 'background-color: ', type: 'property' },
    { label: 'display: flex', insertText: 'display: flex;', type: 'snippet' },
    { label: 'margin', insertText: 'margin: 0;', type: 'property' },
    { label: 'padding', insertText: 'padding: 0;', type: 'property' },
  ]
};

const Editor: React.FC<EditorProps> = ({ 
  content, 
  language, 
  onChange, 
  onBlur, 
  errors = [], 
  breakpoints = [],
  onToggleBreakpoint,
  debugLine = null,
  blame = {},
  showBlame = false,
  onCodeAction
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  
  const [localContent, setLocalContent] = useState(content);
  const [cursorLine, setCursorLine] = useState(1);
  const [foldedStartLines, setFoldedStartLines] = useState<Set<number>>(new Set());
  const [autocomplete, setAutocomplete] = useState<AutocompleteState>({
    visible: false, x: 0, y: 0, filteredSuggestions: [], selectedIndex: 0, triggerWord: ''
  });

  useEffect(() => {
    if (content !== localContent) {
      setLocalContent(content);
    }
  }, [content]);

  useEffect(() => {
    if (preRef.current && (window as any).Prism) {
      const codeElement = preRef.current.querySelector('code');
      if (codeElement) {
        // Use a space suffix to ensure we can see trailing newlines
        codeElement.textContent = localContent + (localContent.endsWith('\n') ? ' ' : '');
        (window as any).Prism.highlightElement(codeElement);
      }
    }
  }, [localContent, language]);

  const lines = useMemo(() => localContent.split('\n'), [localContent]);

  const updateCursorInfo = () => {
    if (textareaRef.current) {
      const textBeforeCursor = textareaRef.current.value.substring(0, textareaRef.current.selectionStart);
      setCursorLine(textBeforeCursor.split('\n').length);
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setLocalContent(value);
    onChange(value);
    updateCursorInfo();
    
    const textBefore = value.substring(0, e.target.selectionStart);
    const wordMatch = textBefore.match(/[\w-]+$/);
    const triggerWord = wordMatch ? wordMatch[0] : '';
    
    if (triggerWord.length >= 1) {
      const filtered = (SUGGESTIONS[language] || []).filter(s => s.label.toLowerCase().includes(triggerWord.toLowerCase()));
      if (filtered.length > 0) {
        const rect = textareaRef.current!.getBoundingClientRect();
        setAutocomplete({
          visible: true, 
          x: 100, 
          y: (cursorLine * 21) + 10 - textareaRef.current!.scrollTop,
          filteredSuggestions: filtered, 
          selectedIndex: 0, 
          triggerWord
        });
        return;
      }
    }
    setAutocomplete(prev => ({ ...prev, visible: false }));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (autocomplete.visible) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setAutocomplete(prev => ({ ...prev, selectedIndex: (prev.selectedIndex + 1) % prev.filteredSuggestions.length }));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setAutocomplete(prev => ({ ...prev, selectedIndex: (prev.selectedIndex - 1 + prev.filteredSuggestions.length) % prev.filteredSuggestions.length }));
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const suggestion = autocomplete.filteredSuggestions[autocomplete.selectedIndex];
        const { selectionStart, value } = e.currentTarget;
        const textBefore = value.substring(0, selectionStart);
        const textAfter = value.substring(selectionStart);
        const wordLength = autocomplete.triggerWord.length;
        const newValue = textBefore.substring(0, textBefore.length - wordLength) + suggestion.insertText + textAfter;
        setLocalContent(newValue);
        onChange(newValue);
        setAutocomplete(prev => ({ ...prev, visible: false }));
        return;
      }
      if (e.key === 'Escape') {
        setAutocomplete(prev => ({ ...prev, visible: false }));
        return;
      }
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (preRef.current) preRef.current.scrollTop = e.currentTarget.scrollTop;
    if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
    if (preRef.current) preRef.current.scrollLeft = e.currentTarget.scrollLeft;
  };

  return (
    <div className="flex-1 flex overflow-hidden relative bg-[var(--bg-editor)] font-mono text-[14px] theme-transition">
      <AutocompleteWidget 
        state={autocomplete} 
        onSelect={(s) => {
          const val = textareaRef.current!.value;
          const start = textareaRef.current!.selectionStart;
          const before = val.substring(0, start - autocomplete.triggerWord.length);
          const after = val.substring(start);
          const nextVal = before + s.insertText + after;
          setLocalContent(nextVal);
          onChange(nextVal);
          setAutocomplete(prev => ({ ...prev, visible: false }));
        }} 
        onClose={() => setAutocomplete(prev => ({ ...prev, visible: false }))} 
      />
      
      <div ref={gutterRef} className="w-12 flex flex-col bg-[var(--bg-gutter)] border-r border-[var(--border)] select-none overflow-hidden theme-transition">
        {lines.map((_, i) => (
          <div key={i} className={`h-[21px] flex items-center px-1 shrink-0 ${cursorLine === i + 1 ? 'bg-white/5' : ''}`}>
            <span className={`flex-1 text-right pr-2 text-[11px] ${cursorLine === i + 1 ? 'text-white font-bold' : 'text-[var(--fg-gutter)]'}`}>{i + 1}</span>
          </div>
        ))}
      </div>

      <div className="flex-1 relative overflow-hidden">
        <pre 
          ref={preRef} 
          className={`absolute inset-0 m-0 p-0 overflow-hidden language-${language} pointer-events-none`}
          aria-hidden="true" 
          style={{ lineHeight: '21px', whiteSpace: 'pre', paddingLeft: '8px' }}
        >
          <code className={`language-${language} block leading-[21px] whitespace-pre`}>
            {localContent}
          </code>
        </pre>
        <textarea
          ref={textareaRef}
          value={localContent}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          onKeyUp={updateCursorInfo}
          onClick={updateCursorInfo}
          onBlur={onBlur}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          className="absolute inset-0 w-full h-full m-0 p-0 leading-[21px] overflow-auto border-none outline-none whitespace-pre resize-none bg-transparent caret-white text-transparent selection:bg-[var(--bg-selection)] selection:text-transparent"
          style={{ paddingLeft: '8px' }}
        />
      </div>
    </div>
  );
};

export default Editor;
