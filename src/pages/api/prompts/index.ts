import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type { Prompt } from '../../../lib/types';

const DB_PATH = path.resolve(process.cwd(), 'prompts.db.json');

async function readDb(): Promise<Prompt[]> {
    try {
        const content = await fs.readFile(DB_PATH, 'utf-8');
        return JSON.parse(content);
    } catch (error: any) {
        if (error.code === 'ENOENT') {
            // If file doesn't exist, return empty array
            return [];
        }
        throw error;
    }
}

async function writeDb(data: Prompt[]): Promise<void> {
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

// GET all prompts
export const GET: APIRoute = async () => {
    try {
        const prompts = await readDb();
        return new Response(JSON.stringify(prompts), { status: 200 });
    } catch (error) {
        return new Response(JSON.stringify({ message: 'Failed to read prompts' }), { status: 500 });
    }
};

// POST a new prompt
export const POST: APIRoute = async ({ request }) => {
    try {
        const { name, type, content } = await request.json();
        if (!name || !type || !content) {
            return new Response(JSON.stringify({ message: 'Missing required fields' }), { status: 400 });
        }

        const prompts = await readDb();
        const newPrompt: Prompt = {
            id: crypto.randomUUID(),
            name,
            type,
            content
        };
        
        prompts.push(newPrompt);
        await writeDb(prompts);

        return new Response(JSON.stringify(newPrompt), { status: 201 });
    } catch (error) {
        return new Response(JSON.stringify({ message: 'Failed to save prompt' }), { status: 500 });
    }
};

// DELETE a prompt
export const DELETE: APIRoute = async ({ request }) => {
    try {
        const url = new URL(request.url);
        const id = url.searchParams.get('id');
        if (!id) {
            return new Response(JSON.stringify({ message: 'Prompt ID is required' }), { status: 400 });
        }

        const prompts = await readDb();
        const filteredPrompts = prompts.filter(p => p.id !== id);

        if (prompts.length === filteredPrompts.length) {
             return new Response(JSON.stringify({ message: 'Prompt not found' }), { status: 404 });
        }

        await writeDb(filteredPrompts);

        return new Response(null, { status: 204 }); // No Content
    } catch (error) {
        return new Response(JSON.stringify({ message: 'Failed to delete prompt' }), { status: 500 });
    }
};