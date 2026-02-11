import React, { useEffect, useRef, useMemo } from 'react';
import { Copy, ExternalLink, WrapText, Component } from 'lucide-react';
import { ErrorItem, CodeActionType } from '../types';

interface GutterContextMenuProps {
  x: number;
  y: number;
  line: number;
  language: string;
  error?: ErrorItem;
  onClose: () => void;
  onAction: (type: CodeActionType) => void;
}

const GutterContextMenu: React.FC<GutterContextMenuProps> = ({ x, y, line, language, error, onClose, onAction }) => {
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

  const menuItems = useMemo(() => {
    const isJS = language === 'javascript' || language === 'typescript';
    const isMarkup = language === 'html' || language === 'xml' || language === 'javascript'; // JSX support simulation

    const refactorActions = [
      {
        id: 'wrapAbbreviation',
        label: 'Wrap with Abbreviation',
        icon: <WrapText size={14} />,
        show: isMarkup,
        type: 'wrapAbbreviation' as CodeActionType,
        color: 'text-[var(--warning)]'
      },
      {
        id: 'extractComponent',
        label: 'Extract to Component',
        icon: <Component size={14} />,
        show: isJS,
        type: 'extractComponent' as CodeActionType,
        color: 'text-orange-400'
      }
    ];

    const navActions = [
      {
        id: 'openFile',
        label: 'Open File',
        icon: <ExternalLink size={14} />,
        show: true,
        type: 'openFile' as CodeActionType,
        color: 'text-[var(--info)]'
      }
    ];

    const utilityActions = [
      {
        id: 'copy',
        label: 'Copy Line',
        icon: <Copy size={14} />,
        show: true,
        type: 'copy' as CodeActionType,
        color: 'text-[var(--fg-tabs)]'
      }
    ];

    return {
      refactor: refactorActions.filter(i => i.show),
      nav: navActions.filter(i => i.show),
      utilities: utilityActions.filter(i => i.show)
    };
  }, [language]);

  return (
    <div
      ref={menuRef}
      className="fixed z-[200] w-64 bg-[var(--bg-sidebar)] border border-[var(--border)] shadow-2xl rounded-lg py-1 animate-in fade-in zoom-in-95 duration-100 overflow-hidden"
      style={{ left: x, top: y }}
    >
      <div className="px-3 py-1.5 text-[10px] uppercase font-bold text-[var(--fg-tabs)] border-b border-[var(--border)] mb-1 flex justify-between">
        <span>Gutter Actions</span>
        <span>Line {line}</span>
      </div>
      
      {error && (
        <div className="px-3 py-2 bg-[var(--error)] bg-opacity-10 border-b border-[var(--border)] mb-1">
          <p className="text-[10px] text-[var(--fg-editor)] opacity-90 leading-relaxed italic">
            "{error.message}"
          </p>
        </div>
      )}

      {menuItems.refactor.length > 0 && (
        <div className="py-1">
          {menuItems.refactor.map(item => (
            <button
              key={item.id}
              onClick={() => {
                onAction(item.type);
                onClose();
              }}
              className="w-full flex items-center px-3 py-2 text-xs text-[var(--fg-editor)] hover:bg-[var(--bg-list-hover)] transition-all text-left group"
            >
              <span className={`mr-3 ${item.color} group-hover:text-white transition-colors`}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}

      <div className="h-px bg-[var(--border)] mx-2 my-1" />

      <div className="py-1">
        {menuItems.nav.map(item => (
          <button
            key={item.id}
            onClick={() => {
              onAction(item.type);
              onClose();
            }}
            className="w-full flex items-center px-3 py-2 text-xs text-[var(--fg-editor)] hover:bg-[var(--bg-list-hover)] transition-all text-left group"
          >
            <span className={`mr-3 ${item.color} group-hover:text-white transition-colors`}>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="h-px bg-[var(--border)] mx-2 my-1" />

      <div className="py-1">
        {menuItems.utilities.map(item => (
          <button
            key={item.id}
            onClick={() => {
              onAction(item.type);
              onClose();
            }}
            className="w-full flex items-center px-3 py-2 text-xs text-[var(--fg-editor)] hover:bg-[var(--bg-list-hover)] transition-all text-left group"
          >
            <span className={`mr-3 ${item.color} group-hover:text-white transition-colors`}>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default GutterContextMenu;