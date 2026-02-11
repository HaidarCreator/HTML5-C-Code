import React, { useState } from 'react';
import { AppSettings, KeyboardShortcut, ShortcutAction } from '../types';
import { Keyboard as KeyboardIcon, Edit2, Check, X } from 'lucide-react';

interface SettingsPanelProps {
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ settings, onSettingsChange }) => {
  const [editingShortcut, setEditingShortcut] = useState<ShortcutAction | null>(null);

  const handleToggleAutoSave = (enabled: boolean) => {
    onSettingsChange({
      ...settings,
      autoSave: { ...settings.autoSave, enabled }
    });
  };

  const handleToggleFormatOnSave = (formatOnSave: boolean) => {
    onSettingsChange({
      ...settings,
      formatOnSave
    });
  };

  const handleIntervalChange = (val: string) => {
    const interval = parseInt(val, 10);
    if (isNaN(interval)) return;
    onSettingsChange({
      ...settings,
      autoSave: { ...settings.autoSave, interval }
    });
  };

  const handleThemeChange = (theme: 'dark' | 'light') => {
    onSettingsChange({
      ...settings,
      theme
    });
  };

  const startEditing = (action: ShortcutAction) => {
    setEditingShortcut(action);
  };

  const handleShortcutKeyDown = (e: React.KeyboardEvent, action: ShortcutAction) => {
    e.preventDefault();
    if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;

    const newShortcut: KeyboardShortcut = {
      key: e.key,
      ctrl: e.ctrlKey || e.metaKey,
      shift: e.shiftKey,
      alt: e.altKey,
      meta: e.metaKey,
      label: settings.shortcuts[action].label
    };

    onSettingsChange({
      ...settings,
      shortcuts: {
        ...settings.shortcuts,
        [action]: newShortcut
      }
    });
    setEditingShortcut(null);
  };

  const formatShortcut = (s: KeyboardShortcut) => {
    const parts = [];
    if (s.ctrl) parts.push('Ctrl');
    if (s.shift) parts.push('Shift');
    if (s.alt) parts.push('Alt');
    parts.push(s.key.toUpperCase());
    return parts.join('+');
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-sidebar)] overflow-y-auto">
      <div className="px-4 py-3 border-b border-[var(--border)]">
        <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--fg-sidebar)]">Settings</h2>
      </div>

      <div className="p-4 space-y-6">
        <section>
          <h3 className="text-xs font-bold text-[var(--accent)] uppercase mb-4 tracking-tighter">Workbench: Appearance</h3>
          <div className="flex flex-col space-y-2">
            <label className="text-[11px] font-bold text-[var(--fg-tabs)]">Color Theme</label>
            <select 
              value={settings.theme}
              onChange={(e) => handleThemeChange(e.target.value as 'dark' | 'light')}
              className="bg-[var(--bg-tabs)] border border-[var(--border)] text-xs text-[var(--fg-sidebar)] p-1 outline-none focus:border-[var(--accent)]"
            >
              <option value="dark">Professional Dark</option>
              <option value="light">Professional Light</option>
            </select>
          </div>
        </section>

        <section>
          <h3 className="text-xs font-bold text-[var(--accent)] uppercase mb-4 tracking-tighter">Text Editor: Formatting</h3>
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold text-[var(--fg-tabs)]">Format On Save</label>
            <input 
              type="checkbox"
              checked={settings.formatOnSave}
              onChange={(e) => handleToggleFormatOnSave(e.target.checked)}
              className="accent-[var(--accent)]"
            />
          </div>
        </section>

        <section>
          <h3 className="text-xs font-bold text-[var(--accent)] uppercase mb-4 tracking-tighter">Keyboard Shortcuts</h3>
          <div className="space-y-1">
            {(Object.keys(settings.shortcuts) as ShortcutAction[]).map((action) => {
              const s = settings.shortcuts[action];
              const isEditing = editingShortcut === action;
              return (
                <div 
                  key={action}
                  className={`group flex items-center justify-between p-2 rounded text-[11px] transition-colors ${isEditing ? 'bg-[var(--bg-input)] ring-1 ring-[var(--accent)]' : 'hover:bg-black/10'}`}
                >
                  <div className="flex flex-col">
                    <span className="text-[var(--fg-sidebar)] font-medium">{s.label}</span>
                    <span className="text-[9px] text-[var(--fg-tabs)]">{action}</span>
                  </div>
                  
                  {isEditing ? (
                    <div 
                      className="text-[var(--accent)] animate-pulse font-mono font-bold"
                      onKeyDown={(e) => handleShortcutKeyDown(e, action)}
                      tabIndex={0}
                    >
                      Press desired keys...
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <code className="bg-[var(--bg-tabs)] px-1.5 py-0.5 rounded border border-[var(--border)] text-[var(--fg-tabs)] font-mono">
                        {formatShortcut(s)}
                      </code>
                      <button 
                        onClick={() => startEditing(action)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-black/10 rounded transition-opacity"
                        title="Change Shortcut"
                      >
                        <Edit2 size={12} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <h3 className="text-xs font-bold text-[var(--accent)] uppercase mb-4 tracking-tighter">Text Editor: Auto Save</h3>
          <div className="space-y-4">
            <div className="flex flex-col space-y-2">
              <label className="text-[11px] font-bold text-[var(--fg-tabs)]">Enabled</label>
              <select 
                value={settings.autoSave.enabled ? 'on' : 'off'}
                onChange={(e) => handleToggleAutoSave(e.target.value === 'on')}
                className="bg-[var(--bg-tabs)] border border-[var(--border)] text-xs text-[var(--fg-sidebar)] p-1 outline-none focus:border-[var(--accent)]"
              >
                <option value="on">On</option>
                <option value="off">Off</option>
              </select>
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-[11px] font-bold text-[var(--fg-tabs)]">Auto Save Delay (ms)</label>
              <input 
                type="number"
                value={settings.autoSave.interval}
                onChange={(e) => handleIntervalChange(e.target.value)}
                className="bg-[var(--bg-tabs)] border border-[var(--border)] text-xs text-[var(--fg-sidebar)] p-1 outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SettingsPanel;