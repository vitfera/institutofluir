# Registro das etapas locais

## Etapa 1 — fundação

Astro 7.4.6, Tailwind 4.3.4, Zod 4 e TypeScript configurados para saída estática.
Coleções tipadas para configuração, páginas, notícias, FAQ, projetos, documentos
 e parcerias. Contato oficial validado em uma única configuração Markdown.

Verificação: cinco testes de publicação/relações passaram; npm run check
terminou com zero erros, avisos ou sugestões de diagnóstico; npm run build gerou
uma página estática. Coleções ainda vazias produzem avisos informativos do loader.
A primeira tentativa identificou bloqueio de telemetria fora do workspace;
ASTRO_TELEMETRY_DISABLED foi definido nos scripts. Tipos Node foram adicionados
após diagnóstico TypeScript. As verificações foram repetidas com sucesso.

O runtime Node 22.23.4 é local ao projeto. Nada foi alterado no Node global,
no WordPress, no remoto ou no cPanel.

## Etapa 2 — visual e navegação

Home editorial, componentes de cabeçalho/rodapé, menu responsivo com submenu
nativo e Escape, link pular para conteúdo, estilos e foco visível. A paleta foi
extraída da logomarca PNG original. A interface não inclui fotos de pessoas sem
autorização nem indicadores inventados. Textos de interface vêm do Markdown.

O responsável atualizou Node para 26.13.0 via nvm. O runtime auxiliar da etapa 1
foi removido; a versão está em .node-version. npm run check terminou com zero
erros/avisos de diagnóstico e npm run build gerou a home. Os cinco testes de
publicação continuaram passando. QA de navegador será registrado na integração
da busca e não representa homologação WCAG completa.

## Etapa 3 — conteúdo

Conversor offline Python com lista explícita de tipos/páginas, remoção de
shortcodes e HTML inseguro, normalização de contato e bloqueio de links para
documentos sem revisão. Foram gerados 37 rascunhos com origem e data histórica:
27 posts, seis respostas FAQ e quatro páginas institucionais.

Páginas institucionais neutras, contato, privacidade, acessibilidade, notícias
e FAQ têm templates públicos. Notícias e respostas importadas aguardam revisão.
A rota /revisao/ existe apenas em dev, permitindo avaliar o acervo sem publicar.

Verificação: 16 testes Python passaram; check terminou sem erros/avisos de
diagnóstico; build estático passou. Conferência confirmou os 37 drafts, ausência
de revisão local, PDFs e arquivos brutos em dist/. Nenhum documento foi aprovado
por esta conversão. As rotas de projetos/transparência são registradas na etapa 4.

## Etapa 4 — projetos e transparência

Duas apresentações institucionais neutras de projetos, cards na home, filtro
por área, detalhes e relações N:N. Transparência tem portas institucionais e
de parcerias, listagens de documentos e relatórios e templates individuais.
As 27 fichas documentais permanecem em rascunho; nenhum PDF foi copiado.
Não foi criada parceria pública fictícia para preencher estados vazios.

Validação global executada pelos layouts confere relações, arquivos públicos e
alternativas HTML. Bloqueia arquivos de servidor, PDFs não aprovados, symlinks e
referências públicas a rascunhos. Parcerias exigem campos MROSC aplicáveis.

Revisão independente encontrou e confirmou correções para raiz public por
symlink, páginas fixas em rascunho e remuneração não aplicável contraditória.
Verificação final: 18 testes Node passaram, check sem erros/avisos de diagnóstico
e build estático de 20 páginas. O revisor reconferiu os três pontos sem bloqueio
adicional. A coleção de parcerias vazia gera avisos informativos do Astro.

## Etapa 5 — busca e SEO

Pagefind Component UI 1.6 no cabeçalho desktop/mobile e página complementar de
busca. Resultados apresentam tipo, título e trecho. Indexação após Astro, apenas
no conteúdo público marcado com data-pagefind-body. Rascunhos, busca, revisão
e 404 não integram o índice. Canonical, Open Graph, Twitter, JSON-LD protegido
e sitemap foram adicionados. Robots e noindex bloqueiam indexação externa local.

Verificação final após npm ci: 18 testes Node, 16 testes Python e seis testes
Playwright passaram; check terminou sem diagnósticos; 22 páginas geradas e
20 indexadas pelo Pagefind. O verificador de artefato conferiu links, telefone,
canonical, sitemap e exclusão de rascunhos. Um teste isolado construiu fixtures
MROSC N:N e documento com alternativa HTML e confirmou as buscas reais.

Axe não encontrou violações nas regras selecionadas nas três páginas centrais
e modal. Home desktop/mobile foi inspecionada em capturas; reflow foi conferido
em 320/375/768/1024/1440 px. Isso não substitui QA manual e homologação WCAG.
A revisão final independente não encontrou bloqueios na etapa 5.

Desenvolvimento também foi conferido por HTTP: 64 rascunhos disponíveis apenas
na área /revisao/, com a rota pública do rascunho ausente. Servidores de teste
foram encerrados. O quinto commit encerra a implementação local autorizada,
sem push, deploy ou alteração de URLs antigas.
