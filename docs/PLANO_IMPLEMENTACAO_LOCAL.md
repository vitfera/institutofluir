# Implementação local — cinco etapas

Data: 05/11/2026. Escopo aprovado pelo responsável: executar as etapas 1–5,
com um commit local por etapa, na pasta e branch main já configuradas.
Sem push, deploy ou substituição do WordPress.

## Arquitetura e organização

Astro estático, Tailwind e TypeScript; coleções Markdown validadas por Zod.
Configuração editorial, contatos e mensagens de interface têm fonte Markdown.
Documentação fica em docs/; conteúdo do site em src/content/.
Backup public_html/ e XML são apenas fontes locais ignoradas pelo Git.
Os rascunhos nunca geram rotas, arquivos públicos, sitemap ou resultados de busca.

## Etapa 1 — fundação

- [x] Criar package.json, lockfile, astro.config.mjs, tsconfig.json e scripts npm.
- [x] Criar src/content.config.ts e src/lib/schemas.ts com schemas para
  configuração, páginas, projetos, notícias, FAQ, documentos e parcerias.
- [x] Testar primeiro as barreiras de publicação: parceria incompleta, documento
  sem revisão, relações inexistentes, telefones divergentes e rascunhos.
- [x] Criar página inicial mínima e documentação de desenvolvimento.
- [x] Executar npm run check, npm test e npm run build; revisar arquivos no índice.
- [x] Commit: feat: cria fundação Astro e coleções Markdown.

## Etapa 2 — visual e navegação

- [x] Criar src/styles/global.css, src/layouts/BaseLayout.astro e componentes
  Header, Footer, PageIntro e ícones locais SVG.
- [x] Reaproveitar somente a logomarca original, sem fotos de pessoas ainda não aprovadas.
- [x] Criar home editorial com apresentação e acessos a Projetos/Transparência,
  hierarquia mobile-first, foco visível e menu com teclado/Escape.
- [x] Publicar apenas textos institucionais neutros e confirmados, sem indicadores inventados.
- [x] Executar check e build; conferir HTML e tamanhos de assets.
- [x] Commit: feat: implementa identidade visual e navegação responsiva.

## Etapa 3 — conteúdo

- [x] Criar conversor offline scripts/migrate_wordpress.py e testes de segurança
  com fixtures sintéticas, sem copiar usuários, formulários, anexos ou segredos.
- [x] Converter páginas selecionadas, 27 posts e seis FAQs em rascunhos Markdown;
  remover shortcodes e HTML inseguro, normalizar telefone e links legados.
- [x] Acrescentar relatório de revisão e preservar origem e datas históricas.
- [x] Criar páginas institucionais públicas neutras e rotas de notícias/FAQ que
  filtram rascunhos, com estados vazios úteis.
- [x] Executar testes do conversor, check e build; verificar ausência de rascunhos.
- [x] Commit: feat: prepara migração editorial do WordPress para Markdown.

## Etapa 4 — projetos e transparência

- [x] Criar listagens e detalhes de projetos, parcerias e documentos, com relações
  múltiplas verificadas no build e estados explícitos de aplicabilidade.
- [x] Preparar Raias do Amanhã e Festival das Minas com informação neutra de origem
  confirmada; manter os textos de execução importados em rascunho separado.
- [x] Criar 27 fichas de documento em rascunho sem copiar PDF para public/.
- [x] Criar parceria de trabalho em rascunho apenas se a fonte documental justificar.
- [x] Validar completude MROSC, datas, situação financeira, privacidade e relações.
- [x] Testar uma ficha completa sintética sem publicá-la nem incluí-la no conteúdo real.
- [x] Commit: feat: estrutura projetos e transparência com validação documental.

## Etapa 5 — busca e SEO

- [ ] Usar Pagefind Component UI no cabeçalho desktop/mobile e índice após Astro.
- [ ] Configurar canonical, Open Graph, JSON-LD de organização, sitemap, robots e 404.
- [ ] Manter versão local sem indexação por padrão; produção depende de configuração explícita.
- [ ] Testar busca, abertura/Escape/foco, rotas e exclusão de dados privados no build.
- [ ] Registrar resultados e limites em docs/VERIFICACAO_LOCAL.md e atualizar status.
- [ ] Commit: feat: integra busca Pagefind e metadados SEO.

## Verificação e limites

Os testes necessários para cada commit serão executados durante a implementação.
A homologação completa de WCAG, leitor de tela, zoom e aprovação editorial faz
parte da etapa 6 e não será presumida. Redirecionamentos permanecem para revisão
posterior. Nenhum dado financeiro ou resultado será inferido pela presença de PDF.
