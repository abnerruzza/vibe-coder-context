import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';

export const POST: APIRoute = async ({ request }) => {
    try {
        const { filePath, basePath } = await request.json();

        if (!filePath || !basePath) {
            return new Response(JSON.stringify({ message: 'filePath and basePath are required' }), { status: 400 });
        }

        const content = await fs.readFile(filePath, 'utf-8');
        const relativePath = path.relative(basePath, filePath).replace(/\\/g, '/');

        const fileData = { [relativePath]: content };

        return new Response(JSON.stringify(fileData), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });

    } catch (error: any) {
        console.error(error);
        if (error.code === 'ENOENT') {
            return new Response(JSON.stringify({ message: 'File not found' }), { status: 404 });
        }
        return new Response(JSON.stringify({ message: 'An internal server error occurred' }), { status: 500 });
    }
};