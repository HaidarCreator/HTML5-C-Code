import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { FileNode, Message } from '../types';

interface GeminiPanelProps {
  activeFile?: FileNode;
}

const GeminiPanel: React.FC<GeminiPanelProps> = ({ activeFile }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hi! I'm Gemini. I can help you with your HTML, CSS, and JS code. What are we building today?" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input;
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const context = activeFile 
        ? `\nCurrent file: ${activeFile.name}\nLanguage: ${activeFile.type}\nContent:\n\`\`\`${activeFile.type}\n${activeFile.content}\n\`\`\``
        : "";

      const prompt = `You are a professional coding assistant integrated into a VS Code clone. Help the user with their code. Keep answers concise and helpful.${context}\n\nUser: ${userMessage}`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
      });

      const text = response.text || "I'm sorry, I couldn't process that.";
      setMessages(prev => [...prev, { role: 'assistant', content: text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Error connecting to Gemini. Please check your network or try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-sidebar)]">
      <div className="flex items-center px-4 py-2 border-b border-[var(--border)] space-x-2">
        <Sparkles size={16} className="text-purple-400" />
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--fg-sidebar)]">Gemini Assistant</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`
              max-w-[90%] p-3 rounded-lg text-xs leading-relaxed
              ${msg.role === 'user' ? 'bg-[var(--accent)] text-white' : 'bg-[var(--bg-tabs)] text-[var(--fg-sidebar)] border border-[var(--border)]'}
            `}>
              <div className="flex items-center mb-1 opacity-50 space-x-1">
                {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                <span className="font-bold">{msg.role === 'user' ? 'You' : 'Gemini'}</span>
              </div>
              <div className="whitespace-pre-wrap">{msg.content}</div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-[var(--bg-tabs)] text-[var(--fg-sidebar)] p-3 rounded-lg text-xs animate-pulse flex items-center space-x-2 border border-[var(--border)]">
               <Sparkles size={12} className="animate-spin" />
               <span>Gemini is thinking...</span>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-[var(--border)]">
        <div className="flex items-center bg-[var(--bg-input)] rounded-md p-1 border border-[var(--border)]">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask Gemini anything..."
            className="flex-1 bg-transparent border-none outline-none text-xs px-2 py-1.5 text-[var(--fg-input)]"
          />
          <button 
            onClick={handleSend}
            disabled={loading}
            className="p-1.5 hover:bg-black/10 rounded-md transition-colors text-[var(--fg-tabs)] hover:text-[var(--fg-sidebar)]"
          >
            <Send size={16} />
          </button>
        </div>
        <p className="text-[10px] text-[var(--fg-tabs)] mt-2 text-center">
          Gemini can make mistakes. Verify important code.
        </p>
      </div>
    </div>
  );
};

export default GeminiPanel;