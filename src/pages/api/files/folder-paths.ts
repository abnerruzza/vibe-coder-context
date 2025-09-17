import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';

async function getAllFiles(dirPath: string): Promise<string[]> {
    let files: string[] = [];
    try {
        const entries = await fs.readdir(dirPath, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dirPath, entry.name);
            if (entry.isDirectory()) {
                files = files.concat(await getAllFiles(fullPath));
            } else {
                files.push(fullPath);
            }
        }
    } catch (error) {
        console.error(`Could not read directory: ${dirPath}`, error);
    }
    return files;
}

export const POST: APIRoute = async ({ request }) => {
    try {
        const { folderPath, basePath } = await request.json();

        if (!folderPath || !basePath) {
            return new Response(JSON.stringify({ message: 'folderPath and basePath are required' }), { status: 400 });
        }

        const allFilePaths = await getAllFiles(folderPath);
        const relativePaths = allFilePaths.map(p => path.relative(basePath, p).replace(/\\/g, '/'));

        return new Response(JSON.stringify(relativePaths), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });

    } catch (error: any) {
        console.error(error);
        return new Response(JSON.stringify({ message: 'An internal server error occurred' }), { status: 500 });
    }
};