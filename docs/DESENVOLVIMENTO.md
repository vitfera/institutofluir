# Desenvolvimento local

O projeto usa Astro estático, Tailwind e coleções Markdown. Não executa PHP,
banco de dados ou servidor Node em produção. O artefato de publicação é dist/.

## Comandos

- `npm ci`: instalação reproduzível a partir do lockfile.
- `npm run dev`: desenvolvimento em http://127.0.0.1:4321.
- `npm run check`: análise dos componentes Astro e TypeScript.
- `npm test`: testes de validação e publicação.
- `npm run build`: geração estática seguida do índice Pagefind.
- `npm run preview`: conferência local do artefato dist/.

O Astro instalado requer Node 22.23.4 ou superior. O responsável atualizou o
Node local para 26.13.0 via nvm; essa versão está em .node-version. Em um terminal
com nvm carregado, selecione essa versão antes de executar os scripts. O runtime
auxiliar inicialmente usado na fundação foi removido após essa atualização.

Documentação fica em docs/. Conteúdo editorial e configuração ficam em
src/content/, em Markdown com frontmatter validado. AGENTS.md permanece na raiz.
Backup public_html/ e o XML bruto ficam ignorados. Nunca copiá-los integralmente
para public/ nem adicioná-los ao Git.

Uma entrada com draft: true não gera página, sitemap ou busca. Para publicar
documentos ou parcerias, primeiro revisar fontes e cumprir os campos exigidos
pelos schemas. A passagem para draft: false não substitui aprovação institucional.

Os commits são locais e organizados por etapa. Push, CI e deploy serão feitos
em ciclos posteriores; o WordPress atual permanece preservado.

## Revisão local dos rascunhos

Com npm run dev, abra http://127.0.0.1:4321/revisao/. A área lista rascunhos
para avaliação editorial e preserva a origem. Ela existe somente no modo dev: o
build de produção não gera suas rotas e Pagefind não indexa seus conteúdos.
Não use a aprovação do build como aprovação institucional de um texto.

## Busca e preview do build

A busca Pagefind usa os arquivos gerados em dist/ e deve ser conferida com:

```bash
npm run build
npm run preview
```

Abra http://127.0.0.1:4321. O servidor dev é voltado à edição e à revisão de
rascunhos; não fornece o índice Pagefind. O preview é a versão estática completa.

Verificações adicionais: npm run verify:build confere o artefato local;
npm run test:migration executa testes Python; npm run test:browser executa
Playwright no Chrome instalado; npm run test:publication usa um projeto
temporário com dados sintéticos para testar documento/parceria e busca.

O build local usa noindex/nofollow e robots com Disallow: /. PUBLIC_SITE_ENV
controla esse comportamento: production é reservado ao build de produção
aprovado. Canonical e sitemap usam o domínio institucional. Isso não autentica
um futuro staging, que também deverá ser protegido conforme a especificação.

O CLI Astro pode detectar agentes e iniciar servidores em background. Os
testes usam --ignore-lock para manter o preview em primeiro plano e encerrá-lo
ao finalizar. Para uso normal, npm run dev e npm run preview seguem o CLI Astro.
