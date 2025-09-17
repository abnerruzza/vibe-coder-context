// Importa os módulos necessários do Node.js usando a sintaxe ES Modules
import { promises as fs } from 'fs';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';

// --- Solução para obter o caminho do diretório atual (equivalente ao __dirname) ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
// ---------------------------------------------------------------------------------

// Define o caminho para o arquivo JSON de entrada de forma segura
const jsonFilePath = path.join(__dirname, 'generated.json');

/**
 * Função principal assíncrona para ler o JSON e gerar os arquivos.
 */
async function generateFilesFromJson() {
  try {
    // 1. LER O ARQUIVO JSON
    const fileContent = await fs.readFile(jsonFilePath, 'utf8');

    // 2. PARSEAR O CONTEÚDO JSON
    const filesToGenerate = JSON.parse(fileContent);

    console.log('Iniciando o processo de geração de arquivos...');

    // 3. ITERAR SOBRE CADA ENTRADA DO OBJETO
    for (const [filePath, content] of Object.entries(filesToGenerate)) {
      try {
        // 4. GARANTIR QUE O DIRETÓRIO EXISTA
        const dirPath = dirname(filePath);
        await fs.mkdir(dirPath, { recursive: true });

        // 5. ESCREVER O ARQUIVO
        await fs.writeFile(filePath, content, 'utf8');
        console.log(`✅ Arquivo criado/atualizado com sucesso: ${filePath}`);
      } catch (writeError) {
        console.error(`❌ Falha ao processar o arquivo ${filePath}:`, writeError);
      }
    }

    console.log('\nProcesso de geração de arquivos finalizado.');

  } catch (error) {
    // Tratamento de erros
    if (error.code === 'ENOENT') {
      console.error(`Erro: O arquivo de entrada ${jsonFilePath} não foi encontrado.`);
    } else if (error instanceof SyntaxError) {
      console.error(`Erro: Falha ao parsear ${jsonFilePath}. Verifique se é um JSON válido.`);
    } else {
      console.error('Ocorreu um erro inesperado:', error);
    }
  }
}

// Executa a função principal
generateFilesFromJson();
