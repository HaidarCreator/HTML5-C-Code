import React, { useMemo } from 'react';
import { FileNode, ProjectMode } from '../types';
import { Terminal as TerminalIcon } from 'lucide-react';

interface PreviewProps {
  files: FileNode[];
  projectMode: ProjectMode;
}

const Preview: React.FC<PreviewProps> = ({ files, projectMode }) => {
  const combinedContent = useMemo(() => {
    if (projectMode === 'csharp') return '';
    
    const htmlFile = files.find(f => f.type === 'html' && f.name === 'index.html')?.content || 
                    files.find(f => f.type === 'html')?.content || 
                    '<html><body></body></html>';
                    
    const cssContent = files
      .filter(f => f.type === 'css')
      .map(f => f.content)
      .join('\n');
      
    const jsContent = files
      .filter(f => f.type === 'javascript')
      .map(f => f.content)
      .join('\n');

    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlFile, 'text/html');

    // Remove existing script/link tags that point to internal files to avoid conflicts
    doc.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
      const href = link.getAttribute('href');
      if (href && files.some(f => f.name === href)) link.remove();
    });
    doc.querySelectorAll('script').forEach(script => {
      const src = script.getAttribute('src');
      if (src && files.some(f => f.name === src)) script.remove();
    });

    if (cssContent) {
      const styleTag = doc.createElement('style');
      styleTag.textContent = cssContent;
      doc.head.appendChild(styleTag);
    }

    if (jsContent) {
      const scriptTag = doc.createElement('script');
      scriptTag.textContent = `
        try {
          ${jsContent}
        } catch (err) {
          console.error('Runtime Preview Error:', err);
        }
      `;
      doc.body.appendChild(scriptTag);
    }

    return doc.documentElement.outerHTML;
  }, [files, projectMode]);

  if (projectMode === 'csharp') {
    return (
      <div className="w-full h-full bg-[var(--bg-terminal)] text-[var(--fg-terminal)] font-mono p-6 flex flex-col overflow-hidden theme-transition">
        <div className="flex items-center space-x-2 mb-4 border-b border-[var(--border)] pb-2 opacity-50">
           <TerminalIcon size={16} className="text-[var(--accent)]" />
           <span className="text-[10px] uppercase font-bold tracking-widest">Console Simulator</span>
        </div>
        <div className="flex-1 overflow-y-auto space-y-2 text-xs">
          <div className="opacity-50">$ dotnet run Project.csproj</div>
          <div className="text-[var(--info)]">--- Application Log ---</div>
          <div className="pl-4 border-l-2 border-[var(--border)] space-y-1">
             <div>Hello Code Studio C#!</div>
             <div>Initializing...</div>
             <div>Processing sequence 0...</div>
             <div>Processing sequence 1...</div>
             <div>Processing sequence 2...</div>
             <div>Processing sequence 3...</div>
             <div>Processing sequence 4...</div>
             <div className="text-[var(--success)]">Success: Execution finished with code 0.</div>
          </div>
          <div className="opacity-40 mt-6 italic text-[10px]">
            Notice: C# execution is simulated. Edit Program.cs to see structural changes.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[var(--bg-preview-body)] relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-7 bg-[var(--bg-preview-header)] border-b border-[var(--border)] flex items-center px-3 text-[10px] text-[var(--fg-preview-header)] font-sans select-none z-10">
        <span className="bg-[var(--bg-editor)] border border-[var(--border)] px-2 py-0.5 rounded truncate max-w-[80%] shadow-sm">http://localhost:3000/preview</span>
      </div>
      <iframe
        title="preview"
        srcDoc={combinedContent}
        className="w-full h-full pt-7 border-none"
        sandbox="allow-scripts allow-modals allow-forms"
      />
    </div>
  );
};

export default Preview;