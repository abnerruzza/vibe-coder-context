import { useContext } from 'react';
import { AppContext } from '../contexts/AppContext';
import type { AppContextType } from '../lib/types';

interface ContextMenuProps {
    onOpenModal: () => void;
    onOpenCodeImplementation: () => void;
}

export default function ContextMenu({ onOpenModal, onOpenCodeImplementation }: ContextMenuProps) {
  const { contextFiles, clearContext } = useContext(AppContext) as AppContextType;

  const hasContext = Object.keys(contextFiles).length > 0;

  return (
    <div className="flex flex-shrink-0 items-center gap-2">
      {hasContext && (
        <>
          <button
            onClick={clearContext}
            className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-red-500"
          >
            Zerar Contexto
          </button>
          <button
            onClick={onOpenModal}
            className="rounded-md bg-green-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-green-500"
          >
            Comprimir Contexto
          </button>
        </>
      )}
      <button
        onClick={onOpenCodeImplementation}
        className="rounded-md bg-purple-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-purple-500"
      >
        Implementar Código Gerado
      </button>
    </div>
  );
}
