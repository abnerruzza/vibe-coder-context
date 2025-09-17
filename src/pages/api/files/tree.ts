import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { FileNode } from '../../../lib/types';

async function fileExists(filePath: string): Promise<boolean> {
    try {
        await fs.access(filePath);
        return true;
    } catch {
        return false;
    }
}

// Recursive function to read directory contents
async function readDirRecursive(dirPath: string): Promise<FileNode[]> {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  const nodes: FileNode[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    const normalizedPath = fullPath.replace(/\\/g, '/');

    if (entry.isDirectory()) {
      nodes.push({
        path: normalizedPath,
        name: entry.name,
        type: 'folder',
        children: await readDirRecursive(fullPath),
      });
    } else {
      nodes.push({
        path: normalizedPath,
        name: entry.name,
        type: 'file',
      });
    }
  }

  return nodes.sort((a, b) => {
    if (a.type === 'folder' && b.type === 'file') return -1;
    if (a.type === 'file' && b.type === 'folder') return 1;
    return a.name.localeCompare(b.name);
  });
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const { basePath } = await request.json();

    if (!basePath || typeof basePath !== 'string') {
      return new Response(JSON.stringify({ message: 'basePath is required' }), { status: 400 });
    }

    if (!path.isAbsolute(basePath)) {
        return new Response(JSON.stringify({ message: 'Only absolute paths are allowed' }), { status: 400 });
    }

    const stats = await fs.stat(basePath);
    if (!stats.isDirectory()) {
      return new Response(JSON.stringify({ message: 'Path is not a directory' }), { status: 400 });
    }

    const [fileTree, pkgJsonExists, yarnLockExists] = await Promise.all([
        readDirRecursive(basePath),
        fileExists(path.join(basePath, 'package.json')),
        fileExists(path.join(basePath, 'yarn.lock'))
    ]);

    const isJsProject = pkgJsonExists && yarnLockExists;

    return new Response(JSON.stringify({ tree: fileTree, isJsProject }), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error: any) {
    console.error(error);
    if (error.code === 'ENOENT') {
        return new Response(JSON.stringify({ message: 'Directory not found' }), { status: 404 });
    }
    return new Response(JSON.stringify({ message: 'An internal server error occurred' }), { status: 500 });
  }
};
