import { readDir } from '@tauri-apps/api/fs';
import type { FileEntry as TauriFileEntry } from '@tauri-apps/api/fs';
import type { FileNode } from './types';

function buildTree(paths: TauriFileEntry[], basePath: string): FileNode[] {
  const tree: { [key: string]: FileNode } = {};

  for (const entry of paths) {
    const relativePath = entry.path.replace(basePath, '').replace(/^\\/, '');
    const parts = relativePath.split(/\\|\//).filter(p => p);
    let currentLevel = tree;
    let currentPath = basePath;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      currentPath = `${currentPath}\\{part}`;

      const isLast = i === parts.length - 1;
      const type = isLast && entry.name ? 'file' : 'folder';

      if (!currentLevel[part]) {
        currentLevel[part] = {
          name: part,
          path: currentPath,
          type: type,
          children: type === 'folder' ? [] : undefined,
        };
      }

      if (type === 'folder' && currentLevel[part].children) {
        // @ts-ignore - we know children exists
        currentLevel = currentLevel[part].children.reduce((acc, child) => {
          acc[child.name] = child;
          return acc;
        }, {});
      } 
    }
  }

  const nestedTree = Object.values(tree);

  function convertToNestedArray(nodes: { [key: string]: FileNode }): FileNode[] {
    return Object.values(nodes).map(node => {
      if (node.children) {
         // @ts-ignore
        const childrenAsObj = node.children.reduce((acc, child) => {
          acc[child.name] = child;
          return acc;
        }, {});
        node.children = convertToNestedArray(childrenAsObj);
      }
      return node;
    });
  }

  const finalTree = paths.reduce((acc: FileNode[], file) => {
		let current = acc;
		const pathParts = file.path.replace(basePath, '').split(/\\|\//).filter(Boolean);

		pathParts.forEach((part, index) => {
			const isFolder = index < pathParts.length - 1 || file.children !== undefined;
			let node = current.find(item => item.name === part);

			if (!node) {
				const nodePath = basePath + '\\' + pathParts.slice(0, index + 1).join('\\');
				node = {
					name: part,
					path: nodePath,
					type: isFolder ? 'folder' : 'file',
					children: isFolder ? [] : undefined,
				};
				current.push(node);
			}

			if (isFolder) {
				current = node.children!;
			}
		});

		return acc;
	}, []);


  return finalTree.sort((a,b) => {
    if (a.type === 'folder' && b.type === 'file') return -1;
    if (a.type === 'file' && b.type === 'folder') return 1;
    return a.name.localeCompare(b.name);
  });
}


export async function getFileTree(basePath: string): Promise<FileNode[]> {
  if (!basePath) return [];
  const entries = await readDir(basePath, { recursive: true });
  return buildTree(entries, basePath);
}
