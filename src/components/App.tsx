import { useState, useCallback, useEffect, useMemo } from 'react';
import type { AppContextType, FileNode, ContextPath } from '../lib/types';
import { AppContext } from '../contexts/AppContext';
import FileTree from './FileTree';
import ContextMenu from './ContextMenu';
import MarkdownModal from './MarkdownModal';
import CodeImplementationModal from './CodeImplementationModal';
import ContextSidebar from './ContextSidebar';
import ProjectSelector from './ProjectSelector';
import { filterTree } from '../lib/tree-utils';

interface ProjectFolder {
    name: string;
    path: string;
}

const JS_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];

export default function App() {
  const [basePath, setBasePath] = useState<string>('');
  const [isJsProject, setIsJsProject] = useState(false);
  const [inputPath, setInputPath] = useState<string>('');
  const [fileTree, setFileTree] = useState<FileNode[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [contextFiles, setContextFiles] = useState<Record<string, string>>({});
  const [contextPaths, setContextPaths] = useState<ContextPath[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCodeImplementationModalOpen, setIsCodeImplementationModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [viewMode, setViewMode] = useState<'project_select' | 'file_tree'>('project_select');
  const [projectFolders, setProjectFolders] = useState<ProjectFolder[]>([]);

  const handleLoadFolder = useCallback(async (path: string) => {
    if (!path) return;
    setIsLoading(true);
    setError(null);
    setFileTree([]);

    try {
      const response = await fetch('/api/files/tree', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ basePath: path }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Failed to fetch file tree');
      }

      const { tree, isJsProject } = await response.json();
      setFileTree(tree);
      setIsJsProject(isJsProject);
      setBasePath(path);
      setInputPath(path);
      setContextFiles({});
      setContextPaths([]);
      setViewMode('file_tree');

    } catch (err: any) {
      console.error('Error loading folder:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const loadDefaultDir = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/files/default-dir');
            if (response.ok) {
                const data = await response.json();
                if (data.folders) {
                    setProjectFolders(data.folders);
                }
            }
        } catch (error) {
            console.warn('Could not load default ~/dev directory.', error);
        } finally {
            setIsLoading(false);
        }
    };
    loadDefaultDir();
  }, []);

  const handleBackToProjects = () => {
    setBasePath('');
    setFileTree([]);
    setContextFiles({});
    setContextPaths([]);
    setIsJsProject(false);
    setSearchTerm('');
    setViewMode('project_select');
  };

  const togglePathInContext = useCallback(async (path: string, type: 'file' | 'folder', name: string) => {
    if (!basePath) return;
    setIsLoading(true);
    setError(null);

    const isAlreadyInContext = contextPaths.some(p => p.path === path);

    try {
        if (isAlreadyInContext) {
            let pathsToRemove: Set<string>;
            if (type === 'folder') {
                const response = await fetch('/api/files/folder-paths', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ folderPath: path, basePath }) });
                if (!response.ok) throw new Error('Failed to get folder paths for removal');
                pathsToRemove = new Set(await response.json());
            } else {
                const relativePath = path.replace(basePath.replace(/\\/g, '/'), '').replace(/^\//, '');
                pathsToRemove = new Set([relativePath]);
            }
            
            setContextFiles(prev => {
                const newFiles = { ...prev };
                pathsToRemove.forEach(p => delete newFiles[p]);
                return newFiles;
            });
            setContextPaths(prev => prev.filter(p => p.path !== path));
        } else {
            const isJsFile = type === 'file' && JS_EXTENSIONS.some(ext => name.endsWith(ext));
            let newContextFiles: Record<string, string> = {};
            let newPathsToAdd: ContextPath[] = [];

            if (isJsProject && isJsFile) {
                const response = await fetch('/api/files/file-with-imports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ filePath: path, basePath }) });
                if (!response.ok) throw new Error('Failed to load file with imports');
                newContextFiles = await response.json();
                newPathsToAdd = Object.keys(newContextFiles).map(relativePath => {
                    const absolutePath = `${basePath.replace(/\\/g, '/')}/${relativePath}`;
                    const fileName = relativePath.split('/').pop() || '';
                    return { path: absolutePath, type: 'file', name: fileName };
                });
            } else if (type === 'folder') {
                const response = await fetch('/api/files/context', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ folderPath: path, basePath }) });
                if (!response.ok) throw new Error('Failed to load folder context');
                newContextFiles = await response.json();
                newPathsToAdd.push({ path, type, name });
            } else {
                const response = await fetch('/api/files/file-content', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ filePath: path, basePath }) });
                if (!response.ok) throw new Error('Failed to load file content');
                newContextFiles = await response.json();
                newPathsToAdd.push({ path, type, name });
            }
            
            setContextFiles(prev => ({ ...prev, ...newContextFiles }));
            setContextPaths(prev => {
                const existingPaths = new Set(prev.map(p => p.path));
                const uniqueNewPaths = newPathsToAdd.filter(p => !existingPaths.has(p.path));
                return [...prev, ...uniqueNewPaths].sort((a, b) => a.name.localeCompare(b.name));
            });
        }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
}, [basePath, contextPaths, isJsProject]);

  const clearContext = useCallback(() => {
    setContextFiles({});
    setContextPaths([]);
  }, []);

  const isPathInContext = useCallback((path: string) => {
    if (!basePath) return false;
    const normalizedBasePath = basePath.replace(/\\/g, '/');
    const normalizedPath = path.replace(/\\/g, '/');
    const relativePath = normalizedPath.replace(normalizedBasePath, '').replace(/^\//, '');
    return Object.keys(contextFiles).some(contextPath => contextPath.startsWith(relativePath));
  }, [basePath, contextFiles]);

  const filteredTree = useMemo(() => {
    if (!searchTerm) return fileTree;
    return filterTree(fileTree, searchTerm);
  }, [fileTree, searchTerm]);

  const appContextValue: AppContextType = { contextFiles, togglePathInContext, clearContext, isPathInContext };

  return (
    <AppContext.Provider value={appContextValue}>
      <div className="mx-auto max-w-6xl">
        {error && <p className="my-4 rounded-md bg-red-900/50 p-3 text-red-300">Erro: {error}</p>}

        {viewMode === 'project_select' ? (
            <div>
                <h1 className="mb-4 text-2xl font-bold">Selecione um Projeto</h1>
                <div className="mb-6 flex gap-2">
                    <input type="text" value={inputPath} onChange={e => setInputPath(e.target.value)} placeholder="Ou cole o caminho absoluto da pasta aqui" className="flex-grow rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                    <button onClick={() => handleLoadFolder(inputPath)} disabled={isLoading} className="rounded-md bg-indigo-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-indigo-800">
                        {isLoading ? 'Carregando...' : 'Carregar'}
                    </button>
                </div>
                <ProjectSelector folders={projectFolders} onSelect={handleLoadFolder} />
            </div>
        ) : (
            <div>
                <button onClick={handleBackToProjects} className="mb-4 text-sm text-zinc-400 hover:text-white">&#8592; Voltar para Projetos</button>
                <div className="flex items-start gap-6">
                    <ContextSidebar paths={contextPaths} basePath={basePath} />
                    <div className="min-w-0 flex-1">
                        <p className="mb-2 truncate text-sm text-zinc-400">Projeto: <code className="rounded bg-zinc-700 px-1 py-0.5 text-zinc-300">{basePath}</code> {isJsProject && <span className='ml-2 text-xs text-cyan-400'>(Projeto JS c/ yarn.lock)</span>}</p>
                        <div className="my-4 flex items-center gap-2">
                            <input
                                type="text"
                                placeholder="Buscar arquivos ou pastas..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="flex-grow rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                             <ContextMenu 
                                onOpenModal={() => setIsModalOpen(true)} 
                                onOpenCodeImplementation={() => setIsCodeImplementationModalOpen(true)}
                             />
                        </div>
                        <div className="mt-4 rounded-md border border-zinc-700 bg-zinc-800 p-4"><FileTree nodes={filteredTree} /></div>
                    </div>
                </div>
            </div>
        )}
      </div>
      
      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-4 rounded-lg bg-zinc-800 p-8 shadow-xl">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-zinc-600 border-t-indigo-500"></div>
            <p className="text-lg font-medium text-zinc-200">Carregando projeto...</p>
            <p className="text-sm text-zinc-400">Analisando estrutura de arquivos</p>
          </div>
        </div>
      )}
      
      <MarkdownModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} contextFiles={contextFiles} />
      <CodeImplementationModal 
        isOpen={isCodeImplementationModalOpen} 
        onClose={() => setIsCodeImplementationModalOpen(false)} 
        basePath={basePath}
      />
    </AppContext.Provider>
  );
}
