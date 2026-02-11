import React from 'react';
import { Download, Copy, FileImage } from 'lucide-react';

interface ImagePreviewProps {
  content: string;
  name: string;
}

const ImagePreview: React.FC<ImagePreviewProps> = ({ content, name }) => {
  const isBase64 = content.startsWith('data:image');
  const displaySrc = isBase64 ? content : `data:image/png;base64,${content}`;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = displaySrc;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopy = async () => {
    try {
      // Create a blob from base64
      const response = await fetch(displaySrc);
      const blob = await response.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type]: blob })
      ]);
      alert('Image copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy image:', err);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-[var(--bg-editor)] theme-transition overflow-hidden">
      <div className="flex items-center justify-between px-6 py-3 border-b border-[var(--border)] bg-[var(--bg-sidebar)]">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-[var(--accent)] bg-opacity-10 rounded-lg">
            <FileImage size={20} className="text-[var(--accent)]" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--fg-editor)]">{name}</h3>
            <p className="text-[10px] text-[var(--fg-tabs)] uppercase tracking-widest font-bold">Image Asset • Studio Gallery</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={handleCopy}
            className="p-2 hover:bg-black/10 rounded-md transition-colors text-[var(--fg-tabs)] hover:text-[var(--accent)] flex items-center space-x-2"
            title="Copy to Clipboard"
          >
            <Copy size={16} />
            <span className="text-xs font-medium">Copy</span>
          </button>
          <button 
            onClick={handleDownload}
            className="p-2 bg-[var(--accent)] text-white rounded-md hover:bg-opacity-90 transition-all flex items-center space-x-2"
            title="Download PNG"
          >
            <Download size={16} />
            <span className="text-xs font-medium">Download</span>
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto p-12 flex items-center justify-center bg-[var(--bg-editor)] pattern-dots">
        <div className="relative group max-w-4xl">
          <div className="absolute -inset-1 bg-gradient-to-r from-[var(--accent)] to-blue-600 rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
          <div className="relative bg-[var(--bg-sidebar)] p-1 rounded-lg border border-[var(--border)] shadow-2xl">
            <img 
              src={displaySrc} 
              alt={name} 
              className="max-w-full h-auto rounded shadow-inner"
            />
          </div>
        </div>
      </div>

      <style>{`
        .pattern-dots {
          background-image: radial-gradient(var(--border) 1px, transparent 0);
          background-size: 24px 24px;
        }
      `}</style>
    </div>
  );
};

export default ImagePreview;