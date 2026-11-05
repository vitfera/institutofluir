# Estado do projeto — Instituto Fluir

Atualizado em 05/11/2026, após implementação local das etapas 1–5.

## Implementado

- Astro 7.4.6 estático, Tailwind 4.3.4, TypeScript e Zod, com npm e lockfile.
- Coleções tipadas: configuração, páginas, projetos, parcerias, notícias,
  perguntas frequentes e documentos.
- Identidade a partir do logo original, home editorial, navegação responsiva,
  foco visível, submenu institucional, cabeçalho e rodapé.
- Páginas institucionais neutras, contato, privacidade, acessibilidade, FAQ,
  Notícias, Projetos, Transparência, busca e 404.
- Duas apresentações públicas neutras: Raias do Amanhã e Festival das Minas,
  sem resultados, valores ou cronogramas não aprovados.
- Projetos e parcerias distintos, com relações N:N e barreiras de publicação.
- Templates de parcerias MROSC e fichas HTML de documentos, com dados aplicáveis
  validados antes da publicação.
- Busca Pagefind Component UI no desktop/mobile, com índice após o build,
  tipo de resultado, título e resumo.
- Canonical, Open Graph, Twitter, JSON-LD, sitemap e robots. Indexação externa
  bloqueada por padrão nesta versão local.

## Conteúdo e acervo

O XML contém 1.097 itens: 14 páginas e 27 posts publicados, seis FAQs, 27
registros de downloads e 921 referências a anexos, além de rascunhos e plugins.
Foram preparados 37 rascunhos editoriais: 27 posts, seis respostas e quatro
páginas institucionais. Todos preservam origem e data histórica.

O backup local public_html/ contém a mídia. As 27 referências de downloads
possuem arquivos locais, ainda sem revisão de conteúdo/privacidade/acessibilidade.
Foram preparadas 27 fichas em rascunho. Nenhum PDF foi copiado para publicação.
Das 921 referências a anexos, 849 têm correspondência direta; as 72 restantes
são da pasta de formulários e não impedem o reaproveitamento editorial conferido.

Os 64 rascunhos podem ser avaliados em /revisao/ somente com npm run dev.
Eles não geram páginas, sitemap nem índice no build. Não há parceria pública
real liberada para publicação. Fixtures de teste ficam exclusivamente em testes
ou em cópia temporária, nunca no conteúdo publicado do Instituto.

Fonte única do contato público: src/content/configuracao/instituto.md.
Telefone e WhatsApp continuam exclusivamente (62) 99644-0254.

## Git e ambiente

Branch main local com origin em https://github.com/vitfera/institutofluir.git.
O trabalho foi organizado em um commit por etapa, sem push. O remoto havia
sido consultado vazio antes da implementação; nenhuma referência remota foi
criada por esta sessão. O backup public_html/, o XML, dist/, dependências e
artefatos de teste permanecem ignorados pelo Git.

O responsável instalou Node 26.13.0 via nvm. O runtime auxiliar inicialmente
usado foi removido; selecionar a versão de .node-version para rodar os scripts.
O WordPress original não foi executado nem alterado.

## Evidências e documentação

- docs/PLANO_IMPLEMENTACAO_LOCAL.md: escopo e tarefas das cinco etapas.
- docs/IMPLEMENTACAO_ETAPAS.md: mudanças e verificações por etapa.
- docs/VERIFICACAO_LOCAL.md: comandos efetivos e limites dos testes.
- docs/DESENVOLVIMENTO.md: instalação, comandos, busca e revisão local.
- docs/DESIGN.md: identidade e decisões de apresentação.
- docs/PROJETOS_TRANSPARENCIA.md: modelos e barreiras documentais.
- docs/migracao/CONVERSAO_MARKDOWN.md: seleção e tratamento do WXR.
- docs/migracao/ARQUIVOS_WORDPRESS.md e documentos-recuperados.csv: conferência
  do backup e catálogo físico.

O kit numerado é a referência histórica de origem; este status registra as
novas evidências do XML, do backup e da implementação.

## Próximas etapas

Homologação visual/editorial e QA completo, revisão dos documentos e imagens,
conferência jurídica/contábil das parcerias, dados institucionais vigentes e
publicação seletiva dos rascunhos. Redirecionamentos permanecem para revisão
posterior. CI, staging e produção não foram configurados ou publicados neste
ciclo; secrets e aprovação serão necessários conforme a especificação.
