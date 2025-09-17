import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';

// Updated Regex to capture relative paths (./, ../) AND alias paths (@/)
const IMPORT_REGEX = /import(?:[\s\w{},*]+from)?\s*['"]((?:@|\.\.?)\/[^'"]+)['"];?/g;
const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];

async function resolveFileExtension(filePath: string): Promise<string | null> {
    // Check with original extension first
    for (const ext of EXTENSIONS) {
        if (filePath.endsWith(ext)) {
            try {
                await fs.access(filePath);
                return filePath;
            } catch {}
        }
    }
    // Check by appending extensions
    for (const ext of EXTENSIONS) {
        try {
            const fullPath = filePath + ext;
            await fs.access(fullPath);
            return fullPath;
        } catch {}
    }
    // Check for index file in directory
    for (const ext of EXTENSIONS) {
        try {
            const fullPath = path.join(filePath, `index${ext}`);
            await fs.access(fullPath);
            return fullPath;
        } catch {}
    }
    return null;
}

export const POST: APIRoute = async ({ request }) => {
    try {
        const { filePath, basePath } = await request.json();
        if (!filePath || !basePath) {
            return new Response(JSON.stringify({ message: 'filePath and basePath are required' }), { status: 400 });
        }

        const fileContent = await fs.readFile(filePath, 'utf-8');
        const filesToInclude: Record<string, string> = {};
        const sourceDir = path.dirname(filePath);

        // Add the original file first
        const originalRelativePath = path.relative(basePath, filePath).replace(/\\/g, '/');
        filesToInclude[originalRelativePath] = fileContent;

        const importMatches = [...fileContent.matchAll(IMPORT_REGEX)];
        
        for (const match of importMatches) {
            const importPath = match[1];
            let resolvedPath: string;

            if (importPath.startsWith('@/')) {
                // Handle alias import: resolve from basePath/src
                const pathWithoutAlias = importPath.substring(2);
                resolvedPath = path.resolve(basePath, 'src', pathWithoutAlias);
            } else {
                // Handle relative import: resolve from the current file's directory
                resolvedPath = path.resolve(sourceDir, importPath);
            }

            const finalPath = await resolveFileExtension(resolvedPath);

            if (finalPath) {
                const relativePath = path.relative(basePath, finalPath).replace(/\\/g, '/');
                if (!filesToInclude[relativePath]) { // Avoid re-reading if already present
                    try {
                        const content = await fs.readFile(finalPath, 'utf-8');
                        filesToInclude[relativePath] = content;
                    } catch (readError) {
                        console.warn(`Could not read imported file: ${finalPath}`);
                    }
                }
            }
        }

        return new Response(JSON.stringify(filesToInclude), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        });

    } catch (error: any) {
        console.error(error);
        return new Response(JSON.stringify({ message: 'An internal server error occurred' }), { status: 500 });
    }
};