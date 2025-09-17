import { FolderIcon, FileIcon } from './icons';
import type { ContextPath } from '../lib/types';

interface ContextSidebarProps {
  paths: ContextPath[];
  basePath: string;
}

export default function ContextSidebar({ paths, basePath }: ContextSidebarProps) {
  if (paths.length === 0) {
    return <aside className="sticky top-6 h-fit w-64 flex-shrink-0 lg:w-72"></aside>; // Keep sidebar space
  }

  const normalizedBasePath = basePath.replace(/\\/g, '/');

  return (
    <aside className="sticky top-6 h-fit w-64 flex-shrink-0 rounded-lg border border-zinc-700 bg-zinc-800 p-4 lg:w-72">
      <h3 className="mb-3 text-base font-semibold text-zinc-200">Contexto</h3>
      <ul className="space-y-2">
        {paths.map(item => {
          const Icon = item.type === 'folder' ? FolderIcon : FileIcon;
          return (
            <li key={item.path} className="flex items-center gap-2 text-sm text-zinc-400">
              <Icon className="h-4 w-4 flex-shrink-0 text-zinc-500" />
              <span className="truncate" title={item.name}>{item.name}</span>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
