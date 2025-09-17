import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';

// Recursive function to get all file paths in a directory
async function getAllFiles(dirPath: string): Promise<string[]> {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    const files = await Promise.all(entries.map(entry => {
        const fullPath = path.join(dirPath, entry.name);
        return entry.isDirectory() ? getAllFiles(fullPath) : fullPath;
    }));
    return files.flat();
}

export const POST: APIRoute = async ({ request }) => {
    try {
        const { folderPath, basePath } = await request.json();

        if (!folderPath || !basePath) {
            return new Response(JSON.stringify({ message: 'folderPath and basePath are required' }), { status: 400 });
        }

        const allFilePaths = await getAllFiles(folderPath);
        
        const contextFiles: Record<string, string> = {};

        await Promise.all(allFilePaths.map(async (filePath) => {
            // Use path.relative to correctly calculate the relative path
            const relativePath = path.relative(basePath, filePath);
            // Normalize to forward slashes for consistency
            const normalizedPath = relativePath.replace(/\\/g, '/');
            try {
              const content = await fs.readFile(filePath, 'utf-8');
              contextFiles[normalizedPath] = content;
            } catch (readError) {
              // Ignore files that can't be read (e.g., binary files, permissions issues)
              console.warn(`Could not read file: ${filePath}`);
            }
        }));

        return new Response(JSON.stringify(contextFiles), {
            status: 200,
            headers: {
                'Content-Type': 'application/json'
            }
        });

    } catch (error: any) {
        console.error(error);
        return new Response(JSON.stringify({ message: 'An internal server error occurred' }), { status: 500 });
    }
}
