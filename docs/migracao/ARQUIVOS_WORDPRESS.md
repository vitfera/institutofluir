# Conferência do backup WordPress

Data: 05/11/2026. Origem: pasta `public_html/` fornecida pelo responsável.

Atualização de 06/11/2026: uma seleção de imagens e os 27 PDFs deste catálogo
foram copiados para src/assets/ e versionados a pedido do responsável. Os
vínculos e a conferência estão em [RECUPERACAO_MIDIAS.md](RECUPERACAO_MIDIAS.md).
O restante deste documento descreve a auditoria inicial de 05/11.
Conferência offline, sem executar PHP ou os plugins do WordPress e sem alterar
os arquivos do backup.

Os caminhos deste relatório são relativos à raiz do projeto. O backup inteiro
está excluído do versionamento pela regra `/public_html/` no `.gitignore`.

## Acervo disponível

Em `public_html/wp-content/uploads/` foram contados 14.201 arquivos não ocultos,
totalizando 3.850.345.028 bytes, aproximadamente 3,85 GB. A contagem inclui
miniaturas, caches, fontes e arquivos de formulários; não representa 14.201
mídias editoriais diferentes.

Foram encontrados 169 arquivos com extensão `.pdf`. A mera presença no backup
não determina finalidade pública, autorização de divulgação ou acessibilidade.

O diretório `formidable/` concentra 12.434 dos arquivos contados. Não foram
inspecionados os documentos de inscrição, nem copiados seus conteúdos ou nomes
para este relatório. Essa origem deve permanecer no acervo local e não ser
importada automaticamente para o novo site.

## Cruzamento com o XML WXR

Das 921 referências a anexos, 849 possuem correspondência direta por caminho
ou pelo metadado de arquivo anexado. As 72 referências sem correspondência
direta são da pasta `formidable/`. Não se fez busca aproximada por nome nem
conferência de anexos privados.

Todas as capas explicitamente vinculadas por `_thumbnail_id` a páginas e posts
com status `publish` têm arquivo local correspondente. Isso não comprova
direitos de imagem, nem significa que toda página tenha capa cadastrada.

Os 27 registros do gerenciador de downloads `wpdmpro` possuem seus arquivos
locais correspondentes. Foram conferidos tamanho, SHA-256 e cabeçalho `%PDF-`:
há 27 hashes distintos e todos os arquivos possuem esse cabeçalho. Essa
conferência técnica não substitui abertura, leitura, validação de integridade
completa ou auditoria de acessibilidade do PDF.

O catálogo [documentos-recuperados.csv](documentos-recuperados.csv) registra
título de origem, slug, URL antiga, caminho local, tamanho e hash. Todos os
itens permanecem com revisão pendente e `aprovado_publicacao = nao`. Não foram
inferidos vínculos de projeto ou parceria.

## Identidade visual

Foram localizadas versões PNG da logomarca em
`public_html/wp-content/uploads/2024/12/`. A versão
`Logo-Instituto-para-site-Retina.png` foi inspecionada visualmente: contém o
nome Fluir, a identificação instituto e o símbolo nas cores azul, turquesa e
laranja. O arquivo tem 200 × 150 pixels; a palavra Retina no nome não comprova
alta resolução. Não foi confirmado um original vetorial nesta conferência.

## Limites e próximos passos

- Revisar conteúdo, atualidade e dados pessoais dos documentos institucionais
  e de transparência antes de gerar suas versões públicas e fichas HTML.
- Selecionar imagens editoriais e verificar autorizações, com atenção às
  fotografias de crianças e adolescentes.
- Usar o XML e os arquivos selecionados na conversão para Markdown, sem
  reaproveitar código PHP, caches ou componentes dos plugins.
- Preservar os arquivos de formulários no acervo local, fora de `src/content/`,
  `public/`, `dist/` e GitHub.
- Revisar redirecionamentos em etapa posterior, conforme orientação do
  responsável. Nenhuma regra foi aplicada.

Esta conferência não valida um backup integral para restauração: não foram
verificados banco de dados, configuração do servidor ou funcionamento do
WordPress. Nenhum arquivo do backup foi publicado, versionado ou alterado.
