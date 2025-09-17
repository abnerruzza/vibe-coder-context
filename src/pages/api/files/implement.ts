import type { APIRoute } from 'astro';
import fs from 'node:fs/promises';
import path from 'node:path';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';

const execAsync = promisify(exec);

export const POST: APIRoute = async ({ request }) => {
    try {
        const { files, basePath } = await request.json();

        if (!files || !basePath) {
            return new Response(JSON.stringify({ message: 'files and basePath are required' }), { status: 400 });
        }

        if (typeof files !== 'object' || Array.isArray(files)) {
            return new Response(JSON.stringify({ message: 'files must be an object' }), { status: 400 });
        }

        // Verificar se o basePath existe
        try {
            await fs.access(basePath);
        } catch {
            return new Response(JSON.stringify({ message: 'Base path does not exist' }), { status: 400 });
        }

        // Criar checkpoint git ANTES de modificar arquivos
        let gitStaged = false;
        let gitError = null;
        
        try {
            // Verificar se é um repositório git
            await execAsync('git rev-parse --git-dir', { cwd: basePath });
            
            // Fazer git add de todos os arquivos existentes como checkpoint
            await execAsync('git add .', { cwd: basePath });
            gitStaged = true;
        } catch (error) {
            // Se não for um repositório git ou houver erro, continuar sem git
            console.warn('Git checkpoint failed:', error);
            gitError = 'Not a git repository or git command failed';
        }

        let filesCreated = 0;
        let filesDeleted = 0;
        const createdFiles: string[] = [];
        const deletedFiles: string[] = [];

        for (const [relativePath, content] of Object.entries(files)) {
            if (typeof content !== 'string' && content !== null) {
                return new Response(JSON.stringify({ message: `Content for "${relativePath}" must be a string or null` }), { status: 400 });
            }

            // Normalizar o caminho e garantir que está dentro do basePath
            const normalizedPath = relativePath.replace(/\\/g, '/');
            const fullPath = path.resolve(basePath, normalizedPath);
            
            // Verificar se o arquivo está dentro do basePath (segurança)
            if (!fullPath.startsWith(path.resolve(basePath))) {
                return new Response(JSON.stringify({ message: `Invalid path: ${relativePath}` }), { status: 400 });
            }

            try {
                if (content === null) {
                    // Deletar o arquivo se o conteúdo for null
                    try {
                        await fs.access(fullPath); // Verificar se o arquivo existe
                        await fs.unlink(fullPath); // Deletar o arquivo
                        filesDeleted++;
                        deletedFiles.push(relativePath);
                    } catch (error: any) {
                        if (error.code !== 'ENOENT') {
                            // Se o erro não for "arquivo não encontrado", é um erro real
                            throw error;
                        }
                        // Se o arquivo não existe, não é um erro - apenas ignore
                    }
                } else {
                    // Criar diretórios se não existirem
                    const dirPath = path.dirname(fullPath);
                    await fs.mkdir(dirPath, { recursive: true });

                    // Escrever o arquivo
                    await fs.writeFile(fullPath, content, 'utf-8');
                    filesCreated++;
                    createdFiles.push(relativePath);
                }
            } catch (error: any) {
                console.error(`Error processing file ${relativePath}:`, error);
                return new Response(JSON.stringify({ 
                    message: `Failed to process file "${relativePath}": ${error.message}`,
                    filesCreated,
                    filesDeleted,
                    createdFiles,
                    deletedFiles
                }), { status: 500 });
            }
        }

        // Retornar resultado com informação do checkpoint
        const totalOperations = filesCreated + filesDeleted;
        const operations = [];
        if (filesCreated > 0) operations.push(`${filesCreated} arquivo(s) criado(s)`);
        if (filesDeleted > 0) operations.push(`${filesDeleted} arquivo(s) deletado(s)`);
        
        const operationMessage = operations.length > 0 ? operations.join(', ') : 'Nenhuma operação realizada';
        const gitMessage = gitStaged ? ' (checkpoint criado antes das mudanças)' : '';
        const message = `${operationMessage}${gitMessage}`;
        
        return new Response(JSON.stringify({ 
                message,
                filesCreated,
                filesDeleted,
                createdFiles,
                deletedFiles,
                gitStaged,
                gitError
            }), {
                 status: 200,
                 headers: { 'Content-Type': 'application/json' },
             });

    } catch (error: any) {
        console.error('Error implementing files:', error);
        return new Response(JSON.stringify({ message: 'An internal server error occurred' }), { status: 500 });
    }
};