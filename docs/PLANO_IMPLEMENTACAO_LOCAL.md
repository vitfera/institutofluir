# Implementação local — cinco etapas

Data: 05/11/2026. Escopo aprovado pelo responsável: executar as etapas 1–5,
com um commit local por etapa, na pasta e branch main já configuradas.
Sem push, deploy ou substituição do WordPress.

Este é o plano de referência da implementação local aprovada. Relatórios de
fechamento, QA e atividades complementares não substituem as cinco etapas abaixo.

## Arquitetura e organização

Astro estático, Tailwind e TypeScript; coleções Markdown validadas por Zod.
Configuração editorial, contatos e mensagens de interface têm fonte Markdown.
Documentação fica em docs/; conteúdo do site em src/content/.
Backup public_html/ e XML são apenas fontes locais ignoradas pelo Git.
No build estático, os rascunhos nunca geram rotas, arquivos públicos, sitemap
ou resultados de busca. A prévia de rascunhos em dev foi acrescentada na
[recuperação de mídias](PLANO_RECUPERACAO_MIDIAS.md), solicitada posteriormente.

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

- [x] Usar Pagefind Component UI no cabeçalho desktop/mobile e índice após Astro.
- [x] Configurar canonical, Open Graph, JSON-LD de organização, sitemap, robots e 404.
- [x] Manter versão local sem indexação por padrão; produção depende de configuração explícita.
- [x] Testar busca, abertura/Escape/foco, rotas e exclusão de dados privados no build.
- [x] Registrar resultados e limites em docs/VERIFICACAO_LOCAL.md e atualizar status.
- [x] Commit: feat: integra busca Pagefind e metadados SEO.

## Verificação e limites

Os testes necessários para cada commit serão executados durante a implementação.
A homologação completa de WCAG, leitor de tela, zoom e aprovação editorial faz
parte da etapa 6 e não será presumida. Redirecionamentos permanecem para revisão
posterior. Nenhum dado financeiro ou resultado será inferido pela presença de PDF.

## Conferência de aderência — 06/11/2026

As cinco etapas foram confrontadas com os arquivos e o histórico local. Os
commits abaixo existem na main e mantêm os IDs da implementação inicial.

| Etapa | Evidência no projeto | Commit |
| --- | --- | --- |
| 1 — fundação | [Coleções](../src/content.config.ts), [schemas](../src/lib/schemas.ts), [barreiras de publicação](../tests/publication.test.ts), [scripts e dependências](../package.json) | `2841beb` |
| 2 — visual e navegação | [Layout](../src/layouts/BaseLayout.astro), [cabeçalho](../src/components/Header.astro), [estilos](../src/styles/global.css), [configuração editorial e contato](../src/content/configuracao/instituto.md) | `c54c58b` |
| 3 — conteúdo | [Conversor offline](../scripts/migrate_wordpress.py), [testes da conversão](../tests/migration/test_migrate_wordpress.py), [notícias](../src/pages/noticias/index.astro), [FAQ](../src/pages/faq.astro), [revisão editorial](REVISAO_EDITORIAL.md) | `39aa55b` |
| 4 — projetos e transparência | [Projetos](../src/pages/projetos/index.astro), [transparência](../src/pages/transparencia/index.astro), [validação de relações](../src/lib/content.ts), [arquivos públicos](../src/lib/public-files.ts), [testes MROSC](../tests/mrosc.test.ts) | `19eaf1b` |
| 5 — busca e SEO | [Lupa](../src/components/SearchControl.astro), [metadados](../src/layouts/BaseLayout.astro), [configuração Astro/sitemap](../astro.config.mjs), [verificador do build](../scripts/verify-build.mjs), [testes de navegador](../tests/browser/site.spec.ts) | `3b59564` |

Resultados efetivos e limites estão em [VERIFICACAO_LOCAL.md](VERIFICACAO_LOCAL.md).
A conferência atual do artefato passou: 23 HTMLs, links locais, contato único,
sitemap, Pagefind e exclusão de rascunhos. Os resultados iniciais por etapa
continuam preservados em [IMPLEMENTACAO_ETAPAS.md](IMPLEMENTACAO_ETAPAS.md).

A recuperação posterior de mídias, os 29 documentos atuais, o saneamento e os
recursos complementares constam em [STATUS_IMPLEMENTACAO.md](STATUS_IMPLEMENTACAO.md).
Eles não alteram os critérios de aprovação editorial ou homologação manual.
O aceite local do responsável continua pendente; staging e hospedagem serão
tratados depois desse aceite. Não houve push, deploy ou substituição do WordPress.

## Restauração do VLibras — solicitação de 07/11/2026

Restaurar o recurso presente no plugin WordPress `vlibras-widget`, conforme
pedido do responsável. Botão flutuante Libras em todas as páginas, com nome
acessível, foco visível, alvo mínimo de 44 px e funcionamento em desktop/mobile.
Carregar o script oficial somente ao acionar o botão; preservar ajuda visível
em falhas e um link para instruções quando JavaScript estiver desativado.

A integração usa a versão atual documentada pelo projeto VLibras, sem PHP,
backend ou cópia dos avatares para o repositório. Textos da interface ficam no
Markdown de configuração. Atualizar acessibilidade/privacidade e conferir o
serviço real, além de testar offline o contrato de integração, falha, repetição,
teclado e reflow. A ferramenta oferece tradução automática para Libras; sua
presença não declara homologação WCAG nem substitui os testes manuais pendentes.

## Docker Compose — solicitação de 09/11/2026

Disponibilizar a revisão local pelo Compose na porta 3018 do host, mapeada
para a porta 4321 do Astro no contêiner. Manter Node 26.13.0, instalação por
lockfile e build inicial para a busca Pagefind. Executar como usuário `node`,
com fontes montadas para leitura e dependências próprias da imagem.

O contexto permite apenas os arquivos da aplicação; WordPress, XML bruto,
Git e credenciais ficam de fora. Essa configuração é de desenvolvimento local;
a publicação no cPanel continua estática. Comandos em
[DESENVOLVIMENTO.md](DESENVOLVIMENTO.md#docker-compose--porta-3018).

Complemento de 09/11: hostname de homologação informado como
`institutofluir.victor.ferreira.nom.br`, com HTTPS no Cloudflare Tunnel e origem
HTTP em `192.168.3.85:3018`. Publicar a porta 3018 na rede e liberar apenas esse
hostname adicional no Astro. Manter rascunhos restritos pela autenticação do
ambiente de homologação, sem alterar a URL institucional ou configurar
túnel/DNS remotamente nesta preparação.

Diagnóstico de 09/11: o build no servidor encerrou após o Astro sem mensagem
do Pagefind. O primeiro ajuste passou a registrar falhas de execução, sinal e
código de saída do binário, mantendo a versão para identificar a causa. O
encerramento silencioso do wrapper foi reproduzido localmente. O diagnóstico
seguinte no servidor registrou `SIGILL`; a VM expõe CPU QEMU sem AVX/AVX2.
Pagefind 1.6.0 reproduziu o sinal em CPU Nehalem emulada, e 1.5.2 executou e
indexou as 21 páginas nesse mesmo ambiente. Fixar 1.5.2 em package.json/lockfile,
preservando o runner e conferindo a busca no navegador. Em 09/11, o responsável
confirmou pelo chat que a execução corrigida no servidor funcionou. Evidências em
[DESENVOLVIMENTO.md](DESENVOLVIMENTO.md#falha-após-o-build-do-astro).

## Ajustes de navegação e conteúdo — 11/11/2026

Solicitação do responsável: um commit local por ajuste.

- [x] Documentos institucionais antes dos grupos anuais em Transparência.
  Conferência em navegador: 29 fichas preservadas; institucionais primeiro e
  anos de 2026 a 2021 em ordem decrescente.
- [x] Remover os atalhos repetidos Documentos / Relatórios e demonstrativos da
  página principal de Transparência, preservando suas URLs.
  Conferência em navegador: dois acessos principais e catálogo preservados;
  `/documentos/` e `/transparencia/relatorios/` continuam respondendo HTTP 200.
- [x] Criar Chamamentos como área geral, agrupada por projeto; retirar edital e
  plano de trabalho de 2026 da listagem de Transparência. A organização editorial
  não altera o caráter de rascunho nem a aprovação pendente dos arquivos.
  PDF do edital conferido: Festival das Minas / Termo 986985/2025 na página 1.
  Resultado: 27 fichas em Transparência e duas em Chamamentos, com as 29 URLs e
  hashes preservados. Check, 31 testes Node, build/verificador, oito testes de
  revisão e 11 testes estáticos passaram. Build: 24 HTMLs, 22 páginas no Pagefind;
  os dois documentos de chamamento continuam fora do artefato público.
- [x] Formatar Missão e Objetivos com títulos e sete itens numerados separados.
  Conferência em navegador a 320, 375 e 1440 px: sete itens sem sobreposição
  ou overflow, com o texto comparado ao original e preservado integralmente.
- [x] Rodapé: identificar o número como exclusivo para WhatsApp, abrir o WhatsApp
  ao clicar e acrescentar `contato@institutofluir.org.br`, confirmado pelo responsável.
  Página Contato alinhada aos mesmos canais. Check, build/verificador, 11 testes
  estáticos e publicação sintética passaram. Docker local reconstruído e saudável
  em 3018. Conferidas cinco páginas em sete larguras (320–1440 px), sem overflow,
  com links de contato de pelo menos 44 px de altura. Axe sem violações nas regras
  selecionadas em Chamamentos, Contato e Cultura. Capturas e relatório em
  `.cache/ajustes-20261111/`; isso não substitui a homologação manual completa.

Validar a interface em desktop e celular, os destinos dos documentos e as
barreiras de publicação. Registrar os resultados efetivos a cada ajuste.

## Home fotográfica — 11/11/2026

Direção escolhida pelo responsável: fotografias dos projetos como destaque
principal, substituindo a gota simples e reduzindo a predominância de fundos
brancos. Manter os textos institucionais, identidade, busca e acessibilidade.

- [x] Configurar no Markdown as fontes fotográficas do banner: feira do Festival
  das Minas (`wp-6762`) e Raias do Amanhã (`wp-6601`), já presentes no acervo local.
  A seleção respeita a visibilidade editorial das notícias; imagens de fontes
  em rascunho continuam restritas à revisão, como nos cards dos projetos.
- [x] Substituir a composição de gota/órbitas por um componente de banner com
  duas fotos, recortes responsivos, legenda de projeto, texto em fundo azul-marinho
  e CTA destacado. Sem fonte visível, manter uma abertura textual com fundo de cor.
  No celular, texto e botões precedem as fotografias, conforme retorno do
  responsável; no desktop, a composição permanece à direita.
- [x] Alternar fundos nas demais seções da home e reforçar as áreas de atuação
  com blocos de cor. Concentrar o CSS na home, preservando as páginas internas.
- [x] Testar carregamento, texto alternativo, prioridades e ausência de imagens
  em rascunho no build. Conferir recortes, contraste, teclado e reflow em desktop
  e celular, capturando antes/depois. Executar check, build e testes pertinentes.
  Check, 31 testes Node, 12 testes estáticos, nove testes de revisão e publicação
  sintética passaram. Cinco larguras (320–1440 px) sem overflow e axe sem violações
  nas regras selecionadas em 375/1440 px. Foco de 3 px conferido com contrastes
  6,05:1, 11,90:1 e 4,85:1 nas chamadas principais. Ordem móvel conferida também
  em 640 px. Evidências e capturas em `.cache/home-20261111/`.
- [x] Atualizar o Docker local e registrar a alteração em um commit local.

A primeira prévia Docker reteve o esquema antigo da configuração durante o
hot reload; a imagem foi reconstruída. A leitura da nova opção é tolerante à
ausência do campo, preservando a abertura textual enquanto o conteúdo sincroniza.
Os limites de homologação editorial, direitos de imagem e acessibilidade manual
continuam vigentes; esta mudança não libera fotos em rascunho no build público.

## Portfólio de projetos recebido em PDF — 11/11/2026

O responsável forneceu `Projetos Instituto Fluir.pdf` como referência e determinou
que o arquivo não seja comitado. O documento é uma carteira para apoio por emenda
parlamentar, com previsões de 2027; não comprova captação ou execução concluída.

- [x] Ignorar o PDF no Git; manter o original fora de src/, public/, dist/ e Docker.
- [x] Preparar Laço Azul, Cine Fluir, Fluir Lab e Batuquinho em Markdown com
  `draft: true`, preservando as áreas descritas e as previsões como planejamento.
- [x] Registrar as informações do Raias do Amanhã para 2027 em página de revisão,
  sem converter metas de atendimento em resultados nem alterar a página pública.
- [x] Permitir a conferência de projetos em rascunho no catálogo e nos detalhes
  locais, com selo de revisão, mantendo-os fora do build, sitemap e Pagefind.
- [x] Conferir os registros contra o PDF, validar o site, documentar a fonte e
  registrar um commit local sem incluir o original ou seus dados de contato históricos.
  Fonte e tratamento em `migracao/PROJETOS_PDF_LOCAL.md`. Check, 31 testes Node,
  dez testes de revisão, 13 estáticos e publicação sintética passaram. O build
  continua com 24 HTMLs e 22 páginas no Pagefind, sem os novos rascunhos.
  Docker reconstruído e saudável em 3018; PDF ausente do contêiner e retorno 404
  para seu caminho HTTP. Conferidas cinco páginas em cinco larguras (320–1440 px),
  sem overflow, os quatro filtros de área e os links do índice de revisão.
  Axe sem violações nas regras selecionadas em Projetos e Fluir Lab. Capturas
  por trecho no celular, captura desktop e relatório em `.cache/projetos-pdf-20261111/`.

## Páginas internas dos projetos — 11/11/2026

Direção solicitada: uma apresentação visual mais forte, resumo sem coluna estreita,
galeria presente mesmo sem fotos cadastradas e notícias relacionadas em cards.
A implementação segue a linguagem fotográfica e as cores aprovadas para a home.

- [x] Criar abertura própria com título, resumo amplo, navegação para as seções e
  imagem panorâmica após o texto. Usar apenas imagens próprias ou de notícias
  relacionadas visíveis no ambiente; não liberar imagens em revisão no build.
- [x] Destacar a apresentação e os dados existentes sem inventar conteúdo,
  números ou resultados. Manter documentos, chamamentos e parcerias relacionados.
- [x] Exibir galeria com imagens próprias ou do acervo relacionado, deduplicadas;
  quando vazia, mostrar uma composição reservada para futuros registros, sem
  imagens falsas, links inativos ou controles sem ação.
- [x] Usar NewsCard nas notícias relacionadas, com foto, data, resumo e título
  em h3 sob o título da seção. Preservar h2 nos outros usos do componente.
- [x] Testar os estados com e sem mídia, hierarquia, destinos e barreiras de
  publicação. Conferir reflow de 320 a 1440 px, teclado e regras axe; atualizar
  Docker local e registrar o ajuste em um commit.

Arquivos previstos: `src/pages/projetos/[slug].astro`, componentes próprios de
abertura/galeria, `src/styles/project-detail.css`, seleção de imagens relacionada
em `src/lib/`, `NewsCard.astro` e sua tipografia em `editorial.css`. Textos da
interface continuam no Markdown de configuração. Verificações: testes Node e
de navegador para seleção de mídia, estados da galeria e cards, seguidos de
check, build/verificador e publicação sintética.

Implementado com `ProjectHero`, `ProjectGallery` e seleção de mídia em
`project-media.ts`. `gallerySources` nos Markdown seleciona três fontes do Raias
e duas do Festival, sem transformar as demais capas ilustrativas em fotos do
projeto. A seleção respeita os rascunhos das fontes e não altera a aprovação
de publicação dessas imagens. Galeria própria continua com prioridade.

Check sem erros, avisos ou hints e 35 testes Node passaram. Os 12 casos da
revisão local e os 14 estáticos passaram; os quatro casos de projeto/chamamento
foram repetidos após a seleção das galerias. Dois seletores da estrutura anterior
foram corrigidos. Build/verificador e publicação sintética passaram; o artefato
mantém 24 HTMLs/22 páginas Pagefind, sem imagens pendentes ou novas rotas draft.

Conferidos os seis projetos em cinco larguras de 320 a 1440 px: 30 layouts sem
overflow ou IDs repetidos. Todas as imagens das duas galerias carregaram, os
links de seção funcionaram por teclado e não houve erros de JavaScript. Resumo
do Fluir Lab em uma linha a 1440 px (1024 px disponíveis), com reflow no celular.
Axe sem violações nas regras selecionadas em Raias, Festival e Fluir Lab a
375/1440 px. Revisão estática final sem novos achados acionáveis. Capturas e
relatório em `.cache/projeto-interno-20261111/`.

Docker reconstruído e saudável em 3018. A ferramenta browse não pôde iniciar
seu daemon por ausência de Bun; as verificações usaram Playwright/Chrome já
instalados no projeto. A homologação manual completa de acessibilidade segue
pendente conforme o checklist geral.

## Modal da galeria de projetos — 11/11/2026

Retorno do responsável: abrir a imagem na própria página e permitir passar para
os lados. Substituir o destino em outra aba por um modal com a imagem inteira,
legenda e contador, setas de navegação, teclado e gesto horizontal no celular.

- [x] Criar teste que confirme abertura na mesma página, mudança de foto por
  setas/teclado e gesto de deslizar, fechamento com Escape e retorno de foco.
- [x] Implementar com dialog nativo, sem dependências, preservando fallback
  acessível sem JavaScript. Impedir rolagem da página atrás do modal e manter
  os botões grandes no celular, a imagem inteira e o texto legível.
- [x] Conferir desktop/celular, teclado, regras axe, estados vazios e barreiras
  de publicação. Atualizar o Docker local e registrar um commit específico.

Implementado em `ProjectGalleryModal.astro` e `gallery-modal.css`. A navegação é
circular, preserva a legenda e o contador e mostra a imagem inteira. Escape,
botão Fechar e clique fora encerram o modal; Tab/Shift+Tab percorrem seus controles
e o fechamento restaura a rolagem e o foco na foto de origem. Galerias vazias
não renderizam modal e uma única imagem não mostra setas sem ação.

Check sem erros, avisos ou hints; build/verificador e seis testes de revisão
pertinentes passaram. A publicação sintética verificou também o modal com uma
imagem pública de teste, incluindo carregamento, ausência de setas, Escape,
retorno de foco e regras axe. Rascunhos continuam fora do artefato.

Modal conferido em seis dimensões entre 320x568 e 1440x1000, incluindo 812x375:
sem overflow, botões de pelo menos 44 px e foco contido. Axe sem violações nas
regras selecionadas a 375/1440 px, sem erros de JavaScript. O gesto horizontal
foi conferido também com eventos de toque via CDP no Chrome emulado; celular
real permanece no checklist humano. Evidências em
`.cache/projeto-interno-20261111/modal-qa.json` e capturas `modal-375.png` e
`modal-1440.png`. Docker reconstruído e saudável em 3018.

## Rodapé sem atalho RSS — 11/11/2026

- [x] Retirar “Acompanhar por RSS”, incluído sem pedido do responsável, do
  rodapé e remover seu texto de interface sem uso.
- [x] Build/verificador passaram. Ausência do link conferida nos 24 HTMLs e
  nas páginas Início, Raias e Contato do Docker local, reconstruído e saudável.
  Correção registrada em commit específico.

## Formas, profundidade e movimento — 12–13/11/2026

Pedido do responsável: fundos abstratos com cores/degradês da paleta e parallax,
cards com contorno/sombra e interação com o mouse, progresso da rolagem acima
do header, movimento no menu e nos ícones das redes sociais. A prévia foi
preparada sem commit em 12/11; em 13/11, o responsável autorizou registrar
as alterações em commits por etapa.

Direção: arcos, faixas curvas e pontos nas bordas das seções, em camadas atrás
do conteúdo; inclinação pequena nos cards; menu com sublinhado e deslocamento
de ícones; redes sociais com botões de 48 px. Sem animação contínua em repouso.
Manter fotos, textos, destinos e ordem móvel da home.

- [x] Implementar camadas decorativas em CSS/HTML na home, projetos, aberturas
  internas e rodapé, com variações de paleta e movimento de fundo por rolagem/mouse.
- [x] Acrescentar profundidade e realce aos cards e interação no menu, preservando
  foco, submenus, toque e links. Ícones sociais com destinos em configuração Markdown.
- [x] Adicionar indicador de progresso, atualizando em rolagem e mudanças de
  altura da página. Desativar inclinação/parallax com movimento reduzido e toque.
- [x] Testar progresso, interação, movimento reduzido, reflow, galeria, busca e
  menu; conferir a prévia local e registrar evidências antes dos commits.
  Docker local não respondeu; a conferência usou o Astro em 4330, conforme abaixo.

Componentes de decoração e progresso, CSS e controlador de movimento ficam
separados da seleção editorial de conteúdo. Os estilos de fundos e de redes
sociais são importados por seus próprios componentes, permitindo etapas
independentes no histórico. O controlador usa requestAnimationFrame
sob demanda e observa somente seções visíveis, sem dependências de animação.

Implementados `SectionScenery`, `VisualEffects`, `SocialLinks` e o controlador
`src/scripts/visual-effects.ts`. As fotos, o conteúdo editorial e as barreiras
de publicação permanecem sob as regras existentes. Instagram `@fluirinstitutobr`
e LinkedIn `/company/instituto-fluir` foram confirmados pelo responsável neste
ajuste e cadastrados em `src/content/configuracao/instituto.md`.

Check sem erros/avisos/hints; 35 testes Node, 14 estáticos, os 20 casos de revisão
(incluindo quatro de movimento) e publicação sintética passaram. O build continua
com 24 HTMLs e 22 páginas Pagefind. A checagem também corrigiu a anotação
HTMLImageElement de um teste de galeria existente. A revisão estática não apontou
problemas acionáveis.

Conferidos 35 layouts: sete páginas em cinco larguras (320–1440 px), sem overflow
ou IDs repetidos. Axe sem violações nas regras selecionadas em Home, Raias,
Transparência e Contato a 375/1440 px. Inclinação, fundo por rolagem, efeitos de
menu/redes, Escape no submenu, progresso após filtro, toque e movimento reduzido
foram conferidos. A ordem móvel do banner foi preservada. Evidências e capturas
em `.cache/visual-movimento-20261112/`, com relatório `qa.json`.

Artefatos de Playwright passaram a ser ignorados pelo watcher do Vite, evitando
recarregamentos por arquivos de QA gerados em .cache/, test-results/ e
playwright-report/. A prévia visual foi conferida em `http://localhost:4330/` via Astro.
O Docker local não respondeu ao compose nem ao HTTP em 3018; foi interrompido
somente o comando compose pendente, sem reiniciar o Docker ou outros containers.
A prévia de 12/11 permaneceu sem staging Git, commit ou push, conforme pedido
inicial. Em 13/11, o registro local passou a ser autorizado; sem push ou deploy.

### Registro em etapas — 13/11/2026

Autorização do responsável: “faça commit por etapas”. Registro local separado em:

1. `0feaa00` — preparação das verificações: watcher ignora artefatos de QA e
   anotação de tipo corrigida no teste de galeria.
2. `8ecfcb3` — fundos abstratos e degradês nas seções da home, projetos,
   aberturas internas e rodapé, com CSS importado pelo componente de decoração.
3. `76a3b05` — parallax, profundidade e inclinação dos cards, interação no menu
   e barra de progresso, com quatro testes de movimento.
4. `ca0bdce` — Instagram e LinkedIn confirmados, ícones interativos, estilos
   próprios e configuração tipada em Markdown.
5. Documentação — atualização deste plano, do status e das diretrizes visuais.

Verificações repetidas em 13/11 após a separação dos estilos: check sem erros,
avisos ou hints; 35 testes Node, 20 de revisão e 14 estáticos passaram.
Build e verificador passaram com 24 HTMLs e 22 páginas no Pagefind, preservando
a exclusão dos rascunhos e do PDF local. Os testes de navegador usam os scripts
`test:review` e `test:browser`; seus artefatos ficam ignorados em
`.cache/commits-20261113/`. O PDF de referência continua ignorado no Git.
Sem push, deploy ou nova tentativa de operação do Docker neste registro.


## Destaque da home e fotos dos projetos — 17/11/2026

Pedido do responsável: inverter Raias do Amanhã e Festival das Minas no destaque
fotográfico da home e aproveitar os registros da pasta local `fotos/`, copiando
somente os arquivos selecionados para dentro do projeto.

- [x] Etapa 1: inverter a ordem em `homeHeroSources`, preservar a composição e
  conferir o resultado no teste de home; registrar um commit específico.
- [x] Etapa 2: conferir as 18 imagens de Raias e Laço Azul, selecionar registros
  úteis sem duplicação, gerar WebP de até 1600 px e miniaturas de 640 px sem
  metadados em `src/assets/noticias/`, usando o fluxo atual de mídia.
- [x] Cadastrar imagens e descrições nos Markdown dos projetos, preservando
  Laço Azul em rascunho; ignorar a pasta original no Git e mantê-la fora do
  contexto Docker. Não depender de `fotos/` para executar ou compilar o site.
- [x] Conferir home, galerias, modal, responsividade e exclusão de rascunhos;
  registrar a origem das imagens em docs/ e criar o segundo commit local.

Sem alteração de textos institucionais, datas de execução ou situação dos
projetos. A home mantém texto antes das fotos no celular. Sem push ou deploy.


Etapa 1 conferida: Raias na foto principal e Festival das Minas na foto de
apoio, sem mudança de layout. Teste da home passou contra a prévia em 4330.
O servidor adicional do Playwright excedeu 30 segundos na inicialização após
a mudança da pasta para o volume externo; a verificação usou a prévia já
ativa, com configuração temporária ignorada em `.cache/fotos-20261117/`.
O teste passou a usar a origem configurada em `baseURL` para detectar imagens
externas, permitindo a mesma verificação em qualquer porta local.


Etapa 1 registrada no commit `efc2fdd`. Na etapa 2 foram incorporadas seis
fotos de Raias e seis de Laço Azul: 24 WebP, com versões grandes e de 640 px,
sem metadados, somando 4.310.698 bytes. A capa própria do Raias alimenta também
a home, mantendo Festival das Minas como foto de apoio na revisão local.
`homeHeroSources` aceita slugs de projetos publicados em destaque ou de notícias
visíveis no ambiente. Laço Azul preserva `draft: true`.

`fotos/` está ignorada no Git e já é excluída pela lista permitida do Docker.
Os originais selecionados foram conferidos por SHA-256 e permanecem intactos.
A aplicação utiliza somente as cópias em src/assets/noticias/. A seleção e os
nomes de origem estão em [FOTOS_PROJETOS.md](migracao/FOTOS_PROJETOS.md).

Check sem erros, avisos ou hints; 35 testes Node, 22 casos de revisão e 15
estáticos passaram. Na revisão, 20 passaram na rodada completa e dois foram
repetidos após ajustar a quantidade dinâmica de fotos no teste de modal e a
origem configurável no teste de paginação sem JavaScript. Os novos testes
confirmam carregamento das duas galerias, navegação e retorno de foco.

Build/verificador passaram: 24 HTMLs, 22 páginas Pagefind e as 12 versões WebP
do Raias. Todas as 12 versões de Laço Azul continuam fora de dist/, assim como
fotos/, o PDF local e as demais mídias em rascunho.

Conferidos 15 layouts (home, Raias e Laço Azul, em 320, 375, 768, 1024 e 1440 px),
sem overflow ou IDs repetidos; seis verificações axe sem violações nas regras
selecionadas e nenhum erro de JavaScript. Fotos verticais inteiras no modal,
fechamento e foco conferidos em 375/1440 px; no celular, o texto da home precede
as fotografias. As 24 imagens responderam como WebP na revisão. Evidências em
`.cache/fotos-20261117/qa.json`, capturas e `arquivos-verificados.json`.

Prévia Astro mantida em `http://localhost:4330/`, conforme pedido do responsável.
Sem push, deploy ou alteração de Docker nesta etapa.

## Build no cPanel do VPS do Conecta — 27/11/2026

O Fluir passou a ter uma tarefa `.cpanel.yml` para build e publicação pelo
Git Version Control, reaproveitando a configuração de Node 24, npm e rsync
do Conecta. O build produz `dist/` com Astro e Pagefind. A sincronização local
exige pasta estática dedicada e usa a mesma validação de destino do fluxo
GitHub Actions. Em produção, o acionamento pelo painel exige o hash aprovado.

Validados 24 testes de deploy e o build completo com Node 24.22.3 no macOS,
com cópia para destinos temporários de staging e produção. O caminho real da
pasta de hospedagem e a execução no VPS ficam para a configuração do cPanel.
[Procedimento de build e publicação](OPERACAO_CPANEL.md#build-pelo-git-version-control-do-cpanel)
