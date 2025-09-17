import { useMemo, useState, useEffect } from 'react';
import type { Prompt } from '../lib/types';

interface MarkdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  contextFiles: Record<string, string>;
}

export default function MarkdownModal({ isOpen, onClose, contextFiles }: MarkdownModalProps) {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [view, setView] = useState<'select_prompt' | 'show_content'>('select_prompt');

  useEffect(() => {
    if (isOpen) {
      // Reset state on open
      setView('select_prompt');
      setSelectedPrompt(null);

      // Fetch prompts
      const fetchPrompts = async () => {
        try {
          const response = await fetch('/api/prompts');
          if (response.ok) {
            const data = await response.json();
            setPrompts(data);
          }
        } catch (error) {
          console.error("Failed to fetch prompts", error);
        }
      };
      fetchPrompts();
    } 
  }, [isOpen]);

  const handlePromptSelect = (prompt: Prompt) => {
    setSelectedPrompt(prompt);
    setView('show_content');
  }

  const markdownContent = useMemo(() => {
    return Object.entries(contextFiles)
      .map(([path, content]) => `# ${path}\n\n${content}`)
      .join('\n\n---\n\n');
  }, [contextFiles]);

  const handleDownload = () => {
    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'context.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const frontendPrompts = prompts.filter(p => p.type === 'frontend');
  const backendPrompts = prompts.filter(p => p.type === 'backend');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
      <div className="relative flex h-[80vh] w-[80vw] flex-col rounded-lg bg-zinc-800 p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-4 top-4 rounded-full p-2 text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-white">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>

        {view === 'select_prompt' && (
          <div>
            <h2 className="mb-4 text-xl font-bold">Selecione um Prompt</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <h3 className="mb-2 border-b border-zinc-600 pb-1 text-lg font-semibold">Frontend</h3>
                {frontendPrompts.length > 0 ? (
                  <ul className="space-y-2">{frontendPrompts.map(p => <li key={p.id} onClick={() => handlePromptSelect(p)} className="cursor-pointer rounded-md p-2 hover:bg-zinc-700">{p.name}</li>)}</ul>
                ) : <p className="text-sm text-zinc-400">Nenhum prompt de frontend cadastrado.</p>}
              </div>
              <div>
                <h3 className="mb-2 border-b border-zinc-600 pb-1 text-lg font-semibold">Backend</h3>
                {backendPrompts.length > 0 ? (
                  <ul className="space-y-2">{backendPrompts.map(p => <li key={p.id} onClick={() => handlePromptSelect(p)} className="cursor-pointer rounded-md p-2 hover:bg-zinc-700">{p.name}</li>)}</ul>
                ) : <p className="text-sm text-zinc-400">Nenhum prompt de backend cadastrado.</p>}
              </div>
            </div>
          </div>
        )}

        {view === 'show_content' && selectedPrompt && (
          <div className="flex h-full flex-col">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <button onClick={() => setView('select_prompt')} className="text-sm text-zinc-400 hover:text-white">&#8592; Voltar</button>
                    <h2 className="text-xl font-bold">Prompt: {selectedPrompt.name}</h2>
                </div>
                <button onClick={handleDownload} className="rounded-md bg-green-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-green-500">Download .md</button>
            </div>
            <textarea readOnly value={selectedPrompt.content} className="h-full w-full flex-1 resize-none rounded-md border border-zinc-600 bg-zinc-900 p-3 font-mono text-sm text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        )}
      </div>
    </div>
  );
}
