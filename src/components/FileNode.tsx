import { useState, useContext } from 'react';
import { twMerge } from 'tailwind-merge';
import { AppContext } from '../contexts/AppContext';
import type { AppContextType, FileNode as FileNodeType } from '../lib/types';
import FileTree from './FileTree';
import { ChevronRightIcon, FileIcon, FolderIcon, FolderOpenIcon } from './icons';

interface FileNodeProps {
  node: FileNodeType;
}

export default function FileNode({ node }: FileNodeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { togglePathInContext, isPathInContext } = useContext(AppContext) as AppContextType;

  const isFolder = node.type === 'folder';
  const isInContext = isPathInContext(node.path);

  const handleNodeClick = (e: React.MouseEvent) => {
    // We only want to toggle when clicking the main div, not the expand button
    if (e.target === e.currentTarget || (e.currentTarget.contains(e.target as Node) && !(e.target as HTMLElement).closest('button'))) {
      togglePathInContext(node.path, node.type, node.name);
    }
  };

  const handleToggleOpen = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent node click when toggling
    if (isFolder) {
      setIsOpen(prev => !prev);
    }
  }

  return (
    <li>
      <div
        className={twMerge(
          'flex cursor-pointer items-center gap-2 rounded-md p-1 transition-colors hover:bg-zinc-700',
          isInContext ? 'text-blue-400' : 'text-zinc-300',
        )}
        onClick={handleNodeClick}
      >
        {isFolder ? (
          <button onClick={handleToggleOpen} className="flex-shrink-0 p-0.5">
            <ChevronRightIcon className={twMerge('h-4 w-4 transition-transform', isOpen && 'rotate-90')} />
          </button>
        ) : (
           <div className="w-[24px] flex-shrink-0"></div> // Spacer to align with folders
        )}

        <div className='flex min-w-0 flex-1 items-center gap-2'>
            {isFolder ? (
                isOpen ? <FolderOpenIcon className="h-5 w-5 flex-shrink-0" /> : <FolderIcon className="h-5 w-5 flex-shrink-0" />
            ) : (
                <FileIcon className="h-5 w-5 flex-shrink-0" />
            )}
            <span className="truncate select-none">{node.name}</span>
        </div>
      </div>

      {isFolder && isOpen && node.children && node.children.length > 0 && (
        <div className="pl-6">
          <FileTree nodes={node.children} />
        </div>
      )}
    </li>
  );
}
