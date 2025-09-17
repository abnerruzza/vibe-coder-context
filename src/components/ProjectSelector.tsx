import { FolderIcon } from './icons';

interface ProjectSelectorProps {
  folders: { name: string; path: string; }[];
  onSelect: (path: string) => void;
}

export default function ProjectSelector({ folders, onSelect }: ProjectSelectorProps) {
  if (!folders || folders.length === 0) {
    return <p className="text-center text-zinc-400">Nenhum projeto ou drive encontrado. Use o campo acima para carregar um caminho manualmente.</p>;
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {folders.map(folder => (
        <button
          key={folder.path}
          onClick={() => onSelect(folder.path)}
          className="flex flex-col items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 p-4 text-center text-zinc-300 transition-colors hover:border-indigo-500 hover:bg-zinc-700"
        >
          <FolderIcon className="h-10 w-10 text-zinc-500" />
          <span className="w-full truncate text-sm font-medium">{folder.name}</span>
        </button>
      ))}
    </div>
  );
}
