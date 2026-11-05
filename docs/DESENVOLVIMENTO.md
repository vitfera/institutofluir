# Desenvolvimento local

O projeto usa Astro estático, Tailwind e coleções Markdown. Não executa PHP,
banco de dados ou servidor Node em produção. O artefato de publicação é dist/.

## Comandos

- `npm ci`: instalação reproduzível a partir do lockfile.
- `npm run dev`: desenvolvimento em http://127.0.0.1:4321.
- `npm run check`: análise dos componentes Astro e TypeScript.
- `npm test`: testes de validação e publicação.
- `npm run build`: geração estática; a etapa 5 acrescenta Pagefind.
- `npm run preview`: conferência local do artefato dist/.

O Astro instalado requer Node 22.23.4 ou superior. O pacote node fornece esse
runtime localmente; scripts npm o encontram em node_modules/.bin, sem alteração
da instalação global. A versão também está em .node-version.

Documentação fica em docs/. Conteúdo editorial e configuração ficam em
src/content/, em Markdown com frontmatter validado. AGENTS.md permanece na raiz.
Backup public_html/ e o XML bruto ficam ignorados. Nunca copiá-los integralmente
para public/ nem adicioná-los ao Git.

Uma entrada com draft: true não gera página, sitemap ou busca. Para publicar
documentos ou parcerias, primeiro revisar fontes e cumprir os campos exigidos
pelos schemas. A passagem para draft: false não substitui aprovação institucional.

Os commits são locais e organizados por etapa. Push, CI e deploy serão feitos
em ciclos posteriores; o WordPress atual permanece preservado.
