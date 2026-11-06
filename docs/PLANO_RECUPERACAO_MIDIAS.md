# Recuperação das mídias editoriais

Solicitação de 06/11/2026: completar a migração local, copiando para o projeto
versionado as imagens das notícias e os arquivos da seção de transparência.

## Decisões

- Recuperar somente imagens vinculadas aos 27 posts importados e os 27 PDFs
  identificados no catálogo de downloads. Não importar o backup inteiro.
- Guardar imagens otimizadas em `src/assets/noticias/` e PDFs originais em
  `src/assets/documentos/`, com origem, tamanho e SHA-256 em catálogos de `docs/`.
- Preservar os textos e os estados editoriais. Notícias e documentos em
  rascunho aparecem nas rotas habituais somente em desenvolvimento local,
  sinalizados para revisão. O build continua excluindo esses conteúdos.
- Servir arquivos a partir das coleções, com caminhos restritos e sem expor
  diretórios arbitrários. PDFs pendentes não entram em `public/` ou `dist/`.
- Não inferir parcerias, valores, atualidade de certidões ou autorizações de
  acessibilidade a partir da cópia dos arquivos.

## Execução

- [x] Recuperar capas e galerias pelo XML, criar WebP com metadados removidos,
  registrar dimensões e miniaturas; copiar os PDFs conferindo os hashes.
- [x] Vincular os arquivos aos Markdown e preencher textos alternativos com
  base na inspeção das imagens.
- [x] Implementar listagem e detalhe de notícias com imagens; catálogo de
  transparência e fichas com PDF funcional no ambiente local.
- [x] Testar seleção de arquivos, caminhos, rascunhos e acesso local; executar
  check, build, testes e navegador em desktop/mobile.
- [x] Atualizar a documentação, criar commit local e deixar o servidor ativo.

## Verificações

`npm run test:migration` verifica o importador e suas restrições. `npm test`
verifica schemas e seleção de arquivos. `npm run check`, `npm run build` e
`npm run verify:build` verificam o artefato estático. O navegador deve abrir uma
notícia com galeria e um documento PDF, verificar todas as imagens locais e
confirmar ausência dos rascunhos/PDFs pendentes no build.
