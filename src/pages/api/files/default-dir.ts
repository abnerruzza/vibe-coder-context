import type { APIRoute } from 'astro';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs/promises';

const getWindowsDrives = async (): Promise<{ name: string; path: string; }[]> => {
    const drives: { name: string; path: string; }[] = [];
    
    // Lista drives de A: até Z:
    for (let i = 65; i <= 90; i++) {
        const driveLetter = String.fromCharCode(i);
        const drivePath = `${driveLetter}:`;
        
        try {
            await fs.access(drivePath);
            drives.push({
                name: `Drive ${driveLetter}:`,
                path: drivePath
            });
        } catch {
            // Drive não existe ou não está acessível
        }
    }
    
    return drives;
};

const getDevFolders = async (devDir: string): Promise<{ name: string; path: string; }[]> => {
    try {
        const entries = await fs.readdir(devDir, { withFileTypes: true });
        
        return entries
            .filter(entry => entry.isDirectory())
            .map(entry => ({
                name: entry.name,
                path: path.join(devDir, entry.name)
            }))
            .sort((a, b) => a.name.localeCompare(b.name));
    } catch {
        return [];
    }
};

export const GET: APIRoute = async () => {
    try {
        const isWindows = os.platform() === 'win32';
        
        if (isWindows) {
            // No Windows, primeiro tenta encontrar pastas dev nos drives
            const drives = await getWindowsDrives();
            const devFolders: { name: string; path: string; }[] = [];
            
            // Procura por pastas 'dev' em cada drive
            for (const drive of drives) {
                const devPath = path.join(drive.path, 'dev');
                const folders = await getDevFolders(devPath);
                devFolders.push(...folders);
            }
            
            // Se encontrou pastas dev, retorna elas
            if (devFolders.length > 0) {
                return new Response(JSON.stringify({ folders: devFolders }), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' }
                });
            }
            
            // Se não encontrou pastas dev, retorna os drives para seleção
            return new Response(JSON.stringify({ folders: drives }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        } else {
            // Em sistemas Unix-like, usa o comportamento original
            const devDir = path.join(os.homedir(), 'dev');
            const folders = await getDevFolders(devDir);
            
            return new Response(JSON.stringify({ folders }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }
    } catch (error) {
        return new Response(JSON.stringify({ folders: [], message: 'Não foi possível carregar projetos ou drives' }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};