# Verificação local das etapas 1–5

Atualização em 06/11/2026: a recuperação de mídia foi verificada conforme a
seção ao final deste documento. Os resultados de 05/11 abaixo são históricos.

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

## Recuperação de mídia — 06/11/2026

- 97 arquivos selecionados conferidos novamente por tamanho e SHA-256:
  70 WebP (35 principais e 35 miniaturas) e 27 PDFs; 43.670.281 bytes.
- Os 70 WebP foram inspecionados com sharp.metadata: sem EXIF, XMP, IPTC,
  ICC ou orientação residual. Os 35 textos alternativos foram revisados
  visualmente e as dimensões estão nos Markdown.
- npm test: 23 testes passaram; npm run test:migration: 25 testes passaram.
- npm run check: zero erros, avisos ou sugestões de diagnóstico.
- npm run build e npm run verify:build: 22 HTMLs, 20 páginas Pagefind;
  exclusão de rascunhos, imagens pendentes, PDFs e rotas de revisão confirmada.
- npm run test:browser: os seis testes do site estático passaram.
- npm run test:review: quatro testes passaram, incluindo a lupa no modo dev,
  70 imagens e 27 PDFs com hash original, galerias e apresentação responsiva.
- npm run test:publication: cópia temporária com notícia aprovada sintética,
  capa, galeria e quatro WebP estáticos; sete rotas HTML conferidas e busca
  documental/parceria preservada. Os arquivos reais pendentes responderam 404.

O QA das rotas de desenvolvimento confere 27 notícias/24 capas, galeria,
carregamento dos 70 WebP, 27 fichas e PDFs com hash original. Também verifica
320/375/768/1440 px e regras axe A/AA selecionadas para notícias, galeria,
transparência e ficha documental. Esse acesso a rascunhos nas rotas habituais
é novo; o relato anterior de 404 em dev foi substituído por essa revisão local.

O teste inicial encontrou 404 nas imagens porque um endpoint sem extensão
explícita recebia barra final com trailingSlash: always. O endpoint agora é
[file].webp.ts. A repetição confirmou imagens sem erro e o teste de publicação
sintética confirmou sua emissão como arquivos estáticos.

O aviso de revisão local identifica o ambiente; os documentos continuam sem
aprovação editorial/de acessibilidade. Axe não representa conformidade completa
WCAG e os PDFs ainda não foram certificados como acessíveis.

## Conclusão técnica local — 06/11/2026

- npm ci em pasta temporária: 299 pacotes instalados a partir do lockfile,
  auditoria npm sem vulnerabilidades informadas, sem alterar o servidor ativo.
- npm run check: zero erros, avisos e sugestões; npm test: 27 testes passaram.
- Migração editorial: 27 testes Python; URLs: 12; deploy offline: 19;
  saneamento de documentos: três; histórico Git: quatro. O teste de histórico
  cobre blobs binários, nomes alterados e preservação do repositório de origem.
- Build: 23 HTMLs, RSS e 21 páginas Pagefind. Verificador de artefato staging
  conferiu 65 arquivos. Nenhum rascunho ou PDF pendente integra o artefato.
- Playwright: seis testes do build e sete da revisão local passaram, incluindo
  filtros globais, 12+12+3 notícias, URL/reload/Voltar, paginação sem JavaScript,
  FAQ, parceiros, organograma, 70 WebP e 29 PDFs com hashes conferidos.
- Publicação sintética passou com indicadores, parceiro, RSS, notícia, duas
  parcerias, ficha documental e seis WebP estáticos, incluindo capa/galeria
  exclusivas de projeto. Axe em mobile passou na parceria (26 regras)
  e na ficha documental (24 regras), sem alegação de conformidade integral.
- QA completo repetido após reiniciar o dev: 131 verificações passaram na rodada
  2026-11-06T08-00-16-396Z. Mais seis combinações de projeto/largura passaram
  com imagens, reflow e axe; relatório em QA_ACESSIBILIDADE.md.
- 27 PDFs/111 páginas originais auditados, mais dois instrumentos/59 páginas.
  Quinze derivados/98 páginas tiveram re-OCR sem falhas nem padrão CPF
  detectado e inspeção visual de amostra; revisão humana segue necessária.
- Catálogo atual: 99 arquivos selecionados, 83.601.088 bytes; 29 PDFs, sendo
  15 cópias de consulta saneadas e 14 originais ainda pendentes de aprovação.

Os resultados anteriores deste documento registram estados históricos.
VALIDACAO_LOCAL_FINAL.md descreve o estado atual e as decisões institucionais
que não podem ser substituídas por testes automatizados.

## Histórico Git saneado — 06/11/2026

A main local foi saneada com substituição dos 13 blobs originais restritos,
backup bundle completo verificado fora do htdocs e preservação da árvore final
e metadados dos 11 commits anteriores à documentação final.
`npm run check:git-privacy` passou no histórico aplicado. O hook local está ativo
e o CI verifica a ancestralidade completa. Não houve push, reset ou exclusão
dos originais privados. Evidências em [GIT_SANEAMENTO.md](GIT_SANEAMENTO.md).

## Classificação por categorias — 06/11/2026

A conferência do XML distinguiu os 27 posts publicados em 24 matérias, dois
posts de Projetos e um Edital. Foram preservados os textos e demais metadados;
apenas tipo editorial e slugs das categorias foram acrescentados.

Antes da correção, os testes falharam com 27 cards em Notícias, projeto/edital
no RSS e destino incorreto do edital. Após a correção: 28 testes Node, 28 de
migração e 13 de URLs passaram; check terminou sem diagnósticos; build gerou
23 HTMLs e 21 páginas Pagefind, e o verificador passou. Os sete testes de
revisão e seis do site estático passaram, com 24 matérias, 23 capas, duas
páginas de 12, filtros, navegação sem JavaScript e os 29 PDFs preservados.

A publicação sintética confirmou que posts classificados como projeto/edital,
mesmo marcados como publicados na cópia isolada, ficam fora das rotas de
notícias, home, RSS e sitemap. Imagens exclusivas sem destino publicado também
não foram emitidas. Projetos, documentos, relações e Pagefind continuaram
funcionando. Não houve push, deploy ou liberação de conteúdo real.

A rodada ampliada de 131 verificações registrada acima é anterior a essa
classificação; não foi reapresentada como uma nova rodada completa. A
conferência individual está em [CLASSIFICACAO_POSTS.md](migracao/CLASSIFICACAO_POSTS.md).
