# Verificação local das etapas 1–5

Data: 05/11/2026. Ambiente: macOS, Node 26.13.0 via nvm, npm 11.20.0 e Chrome
instalado. Escopo: verificações da implementação local, sem deploy ou aprovação
institucional de documentos. Não substitui a homologação completa da etapa 6.

## Resultados executados

| Comando | Resultado |
| --- | --- |
| npm ci | 299 pacotes instalados a partir do lockfile |
| npm test | 18 testes passaram |
| npm run test:migration | 16 testes Python passaram |
| npm run check | Zero erros, avisos ou sugestões de diagnóstico |
| npm run build | 22 páginas estáticas e índice Pagefind com 20 páginas em português |
| npm run verify:build | Links locais, canonical, contato, sitemap e exclusão de rascunhos conferidos |
| npm run test:browser | Seis testes Playwright passaram |
| npm run test:publication | Build e busca com fixtures documentais sintéticas passaram em cópia temporária |

O npm ci emitiu avisos sobre scripts de instalação de esbuild e fsevents;
o build posterior funcionou. Astro emite avisos informativos porque a coleção
de parcerias reais está vazia. Não foi criado conteúdo fictício para ocultá-los.
O ambiente de testes também informa coexistência de NO_COLOR/FORCE_COLOR.

## Navegador

- Busca pela lupa encontra Raias do Amanhã e Festival das Minas, apresenta tipo
  e resumo, e devolve o foco ao fechar com Escape.
- Busca por DRE retorna zero resultados; fichas documentais em rascunho não
  entram no índice.
- Menu mobile e lupa funcionam em 375 px. O menu responde a Escape.
- Home, Projetos e Transparência foram conferidos em 320, 375, 768, 1024 e
  1440 px sem overflow horizontal global.
- Canonical e telefone oficial foram conferidos no HTML servido.
- Revisão local, notícia e documento ainda em rascunho responderam 404 no preview.
- Axe não encontrou violações nas regras WCAG A/AA selecionadas na home,
  Projetos, Transparência e no modal de busca testado.
- Sem JavaScript, menu e link de acesso à busca permanecem disponíveis.
- Capturas de desktop e mobile foram inspecionadas; artefatos ficam em
  test-results/, fora do Git.

Os testes não comprovam conformidade integral WCAG 2.2 AA. Ainda faltam leitura
manual com VoiceOver/NVDA, zoom 200/400%, dispositivos reais, conteúdo integral,
mídia e PDFs acessíveis, além da homologação editorial.

## Publicação documental sintética

O teste copia somente o aplicativo e assets selecionados para uma pasta
fluir-publication-* em /private/tmp. Não copia XML, backup, Git ou credenciais.

Na cópia isolada, cria dois projetos e duas parcerias inteiramente sintéticos,
um documento PDF mínimo e uma alternativa HTML. Confere campos MROSC, valores
global e liberado distintos, remuneração, contas, relações N:N, sitemap e busca
real no navegador pela API Pagefind. Encerra servidor e navegador e remove a
cópia ao terminar. Nenhuma fixture é acrescentada ao conteúdo real ou ao dist/
do Instituto.

## Barreiras de publicação

Os 37 conteúdos importados e as 27 fichas documentais permanecem rascunhos.
Nenhum PDF está em public/ ou no dist/ real. Relações inexistentes ou públicas
para rascunhos interrompem o build; documentos exigem revisão e arquivos
aprovados. Páginas fixas obrigatórias também não podem usar rascunhos.

Revisão independente encontrou e reconferiu correções de symlinks na raiz
public/, metadados de rascunhos em rotas fixas e campos ocultos contraditórios
em aplicabilidade MROSC. Os testes de regressão correspondentes passaram.

## Desenvolvimento e revisão

O servidor npm run dev foi iniciado e conferido por HTTP: /revisao/ respondeu
200, listou os 64 rascunhos e abriu um detalhe de revisão; o mesmo rascunho
em /noticias/ respondeu 404. A área mantém noindex/nofollow. O servidor de
verificação foi encerrado após a conferência.

## Busca, SEO e ambiente

Pagefind Component UI 1.6 usa assets locais, modal no cabeçalho desktop/mobile,
resultado com tipo, título e trecho e página complementar /busca/.
O índice é gerado após Astro e considera apenas data-pagefind-body.
Não indexa bytes dos PDFs; a ficha HTML publicada é a unidade pesquisável.

PUBLIC_SITE_ENV é local por padrão. O build mantém noindex/nofollow e robots
com Disallow: /. Uma futura configuração production libera a indexação;
não representa autorização de publicação ou deploy. Sitemap/canonical apontam
ao domínio institucional. Staging ainda precisará de autenticação.

A busca completa é conferida com npm run build seguido de npm run preview.
A área /revisao/ só existe com npm run dev e não integra o build.

Nenhum push, deploy, redirect ou alteração do WordPress foi realizado.
