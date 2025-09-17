import { useState } from 'react';

interface CodeImplementationModalProps {
  isOpen: boolean;
  onClose: () => void;
  basePath: string;
}

export default function CodeImplementationModal({ isOpen, onClose, basePath }: CodeImplementationModalProps) {
  const [jsonInput, setJsonInput] = useState('');
  const [isValidJson, setIsValidJson] = useState(false);
  const [parsedJson, setParsedJson] = useState<Record<string, string> | null>(null);
  const [isImplementing, setIsImplementing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const validateJson = (input: string) => {
    try {
      if (!input.trim()) {
        setIsValidJson(false);
        setParsedJson(null);
        setError(null);
        return;
      }

      const parsed = JSON.parse(input);
      
      // Validar se é um objeto com chaves sendo caminhos de arquivo e valores sendo strings
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        throw new Error('JSON deve ser um objeto');
      }

      for (const [key, value] of Object.entries(parsed)) {
        if (typeof value !== 'string' && value !== null) {
          throw new Error(`Valor para "${key}" deve ser uma string ou null (para deletar)`);
        }
        if (!key.includes('/') && !key.includes('\\')) {
          throw new Error(`Chave "${key}" deve ser um caminho de arquivo válido`);
        }
      }

      setIsValidJson(true);
      setParsedJson(parsed);
      setError(null);
    } catch (err: any) {
      setIsValidJson(false);
      setParsedJson(null);
      setError(err.message);
    }
  };

  const handleJsonChange = (value: string) => {
    setJsonInput(value);
    validateJson(value);
  };

  const handleImplement = async () => {
    if (!parsedJson || !isValidJson) return;

    setIsImplementing(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/files/implement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          files: parsedJson, 
          basePath 
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erro ao implementar arquivos');
      }

      const result = await response.json();
      setSuccess(result.message);
      
      if (!result.gitStaged && result.gitError) {
        console.warn('Git staging info:', result.gitError);
      }
      
      // Limpar o formulário após sucesso
      setTimeout(() => {
        setJsonInput('');
        setIsValidJson(false);
        setParsedJson(null);
        setSuccess(null);
        onClose();
      }, 2000);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsImplementing(false);
    }
  };

  const handleClose = () => {
    setJsonInput('');
    setIsValidJson(false);
    setParsedJson(null);
    setError(null);
    setSuccess(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={handleClose}>
      <div className="relative flex h-[80vh] w-[80vw] max-w-4xl flex-col rounded-lg bg-zinc-800 p-6 shadow-xl" onClick={e => e.stopPropagation()}>
        <button 
          onClick={handleClose} 
          className="absolute right-4 top-4 rounded-full p-2 text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-white"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <div className="mb-4">
          <h2 className="text-xl font-bold">Implementar Código Gerado</h2>
          <p className="text-sm text-zinc-400 mt-1">
            Cole o JSON com os arquivos a serem criados/deletados no formato: <code className="bg-zinc-700 px-1 rounded">{`{"src/components/Example.tsx": "conteúdo do arquivo"}`}</code><br/>
            Para deletar um arquivo, use <code className="bg-zinc-700 px-1 rounded">null</code> como valor: <code className="bg-zinc-700 px-1 rounded">{`{"pages/EdicaoTemplatePage.tsx": null}`}</code>
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-900/50 p-3 text-red-300">
            <strong>Erro:</strong> {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-md bg-green-900/50 p-3 text-green-300">
            <strong>Sucesso:</strong> {success}
          </div>
        )}

        <div className="flex-1 flex flex-col">
          <label className="mb-2 text-sm font-medium text-zinc-300">
            JSON dos Arquivos:
          </label>
          <textarea
            value={jsonInput}
            onChange={(e) => handleJsonChange(e.target.value)}
            placeholder={`{\n  "src/components/NewComponent.tsx": "import React from 'react';\n\nexport default function NewComponent() {\n  return <div>Hello World</div>;\n}",\n  "src/utils/helper.ts": "export const helper = () => {\n  return 'helper function';\n}",\n  "pages/EdicaoTemplatePage.tsx": null\n}`}
            className="flex-1 rounded-md border border-zinc-600 bg-zinc-900 p-3 text-zinc-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
          
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {jsonInput && (
                <div className={`text-sm ${isValidJson ? 'text-green-400' : 'text-red-400'}`}>
                  {isValidJson ? '✓ JSON válido' : '✗ JSON inválido'}
                </div>
              )}
              {isValidJson && parsedJson && (
                <div className="text-sm text-zinc-400">
                  {Object.keys(parsedJson).length} arquivo(s) para criar
                </div>
              )}
            </div>
            
            <button
              onClick={handleImplement}
              disabled={!isValidJson || isImplementing}
              className="rounded-md bg-indigo-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-800"
            >
              {isImplementing ? 'Implementando...' : 'Implementar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}