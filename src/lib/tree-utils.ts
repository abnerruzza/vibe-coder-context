import type { FileNode } from './types';

/**
 * Recursively filters a tree of FileNode based on a search term.
 * A folder is kept if its name matches or if any of its descendants match.
 */
export function filterTree(nodes: FileNode[], term: string): FileNode[] {
  if (!term) {
    return nodes;
  }

  const lowerCaseTerm = term.toLowerCase();

  function recursiveFilter(nodeList: FileNode[]): FileNode[] {
    return nodeList.reduce<FileNode[]>((acc, node) => {
      if (node.type === 'folder') {
        const filteredChildren = recursiveFilter(node.children || []);
        
        if (node.name.toLowerCase().includes(lowerCaseTerm) || filteredChildren.length > 0) {
          // Keep the folder, but with its potentially filtered children
          acc.push({ ...node, children: filteredChildren });
        }
      } else { // It's a file
        if (node.name.toLowerCase().includes(lowerCaseTerm)) {
          acc.push(node);
        }
      }
      return acc;
    }, []);
  }

  return recursiveFilter(nodes);
}
