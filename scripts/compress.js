// COLOQUE ISTO NO LUGAR:
import fs from 'fs/promises';
import path from 'path';
// compilar.cjs


// Adicione aqui nomes de arquivos ou pastas que você deseja IGNORAR.
const ignoreList = [
  'node_modules',
  '.git',
  '.vscode',
  'dist',
  'build',
  '.DS_Store',
  'vite.config.ts',
  'vitest.config.ts',
  'astro.config.mjs',
];

const allowedExtensions = [
  '.ts',
  '.jsx',
  '.tsx',
  ".astro",
];
// --------------------

async function gerarMarkdown() {
  try {
    const startPath = process.argv[2];
    const outputFileName = process.argv[3] || 'output.md';

    if (!startPath) {
      console.error('ERRO: Por favor, especifique o caminho da pasta que deseja analisar.');
      console.log('Uso: node compilar.cjs <pasta_de_origem> [nome_do_arquivo_de_saida.md]');
      return;
    }

    const rootPath = path.resolve(startPath);
    const outputPath = path.resolve(outputFileName);

    ignoreList.push(path.basename(outputPath));

    console.log(`Analisando a pasta: ${rootPath}`);
    if (allowedExtensions.length > 0) {
      console.log('Incluindo apenas as extensões:', allowedExtensions.join(', '));
    }

    const allContent = [];

    async function processarDiretorio(currentPath) {
      const items = await fs.readdir(currentPath, { withFileTypes: true });

      for (const item of items) {
        const itemPath = path.join(currentPath, item.name);

        if (ignoreList.includes(item.name)) {
          continue;
        }

        if (item.isDirectory()) {
          await processarDiretorio(itemPath);
        } else if (item.isFile()) {
          // --- LÓGICA DO FILTRO DE EXTENSÃO ---
          const fileExtension = path.extname(item.name).toLowerCase();
          if (allowedExtensions.length > 0 && !allowedExtensions.includes(fileExtension)) {
            continue; // Pula para o próximo arquivo se a extensão não for permitida
          }
          // --- FIM DO FILTRO ---

          try {
            const fileContent = await fs.readFile(itemPath, 'utf8');
            const relativePath = path.relative(rootPath, itemPath).replace(/\\/g, '/');

            const formattedBlock = [
              `# ${relativePath}`,
              fileContent,
              '---'
            ].join('\n');

            allContent.push(formattedBlock);
            console.log(`Processado: ${relativePath}`);
          } catch (readError) {
            console.warn(`AVISO: Não foi possível ler o arquivo ${itemPath}. Pulando.`);
          }
        }
      }
    }

    await processarDiretorio(rootPath);
    const finalMarkdown = allContent.join('\n\n');
    await fs.writeFile(outputPath, finalMarkdown);

    console.log(`\n✅ Sucesso! ${allContent.length} arquivos foram compilados em: ${outputPath}`);
  } catch (error) {
    console.error('\n❌ Ocorreu um erro durante a execução do script:');
    console.error(error.message);
  }
}

gerarMarkdown();
