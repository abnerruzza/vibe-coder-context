import { useState, useEffect } from 'react';
import type { Prompt } from '../lib/types';

export default function PromptsManager() {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [name, setName] = useState('');
  const [type, setType] = useState<'frontend' | 'backend'>('frontend');
  const [content, setContent] = useState('');

  const fetchPrompts = async () => {
    try {
      const response = await fetch('/api/prompts');
      if (response.ok) {
        const data = await response.json();
        setPrompts(data);
      }
    } catch (error) {
      console.error('Failed to fetch prompts', error);
    }
  };

  useEffect(() => {
    fetchPrompts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, type, content }),
      });
      if (response.ok) {
        fetchPrompts(); // Refresh list
        setName('');
        setType('frontend');
        setContent('');
      }
    } catch (error) {
      console.error('Failed to save prompt', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
        await fetch(`/api/prompts?id=${id}`, { method: 'DELETE' });
        fetchPrompts(); // Refresh list
    } catch (error) {
        console.error('Failed to delete prompt', error);
    }
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Gerenciar Prompts</h1>
      
      <div className="mb-8 rounded-lg border border-zinc-700 bg-zinc-800 p-6">
        <h2 className="mb-4 text-xl font-semibold">Cadastrar Novo Prompt</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-medium">Nome do Prompt</label>
            <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="w-full rounded-md border border-zinc-600 bg-zinc-700 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Tipo</label>
            <select value={type} onChange={e => setType(e.target.value as any)} className="w-full rounded-md border border-zinc-600 bg-zinc-700 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="frontend">Frontend</option>
              <option value="backend">Backend</option>
            </select>
          </div>
          <div>
            <label htmlFor="content" className="mb-1 block text-sm font-medium">Conteúdo do Prompt</label>
            <textarea id="content" value={content} onChange={e => setContent(e.target.value)} required rows={8} className="w-full rounded-md border border-zinc-600 bg-zinc-700 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <button type="submit" className="rounded-md bg-indigo-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-indigo-500">Salvar Prompt</button>
        </form>
      </div>

      <div>
        <h2 className="mb-4 text-xl font-semibold">Prompts Salvos</h2>
        <div className="space-y-4">
          {prompts.length > 0 ? prompts.map(p => (
            <div key={p.id} className="rounded-md border border-zinc-700 bg-zinc-800 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold">{p.name} <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${p.type === 'frontend' ? 'bg-sky-700' : 'bg-emerald-700'}`}>{p.type}</span></h3>
                </div>
                <button onClick={() => handleDelete(p.id)} className="text-sm text-red-400 hover:text-red-300">Deletar</button>
              </div>
              <pre className="mt-2 whitespace-pre-wrap rounded-md bg-zinc-900 p-3 font-mono text-sm text-zinc-300">{p.content}</pre>
            </div>
          )) : <p className="text-zinc-400">Nenhum prompt cadastrado.</p>}
        </div>
      </div>
    </div>
  );
}