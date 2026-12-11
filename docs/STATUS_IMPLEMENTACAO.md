# Estado do projeto — Instituto Fluir

Atualizado em 11/12/2026, após a aprovação das cópias para consulta.
A validação de hospedagem continua pendente.
Staging e hospedagem ficam para depois da validação local, por decisão do responsável.

Plano de referência: [PLANO_IMPLEMENTACAO_LOCAL.md](PLANO_IMPLEMENTACAO_LOCAL.md),
com as cinco etapas aprovadas e a conferência de arquivos/commits por etapa.
Os demais checklists e relatórios registram atividades e evidências complementares.

## Aprovação editorial em 10/12/2026

O responsável autorizou a saída dos 75 registros da revisão editorial. O site
estático passa a exibir 24 notícias, os quatro projetos do portfólio, as seis
respostas do FAQ, os dois parceiros, as páginas institucionais recuperadas
e o planejamento do Raias para 2027. Os três posts que são dossiês ou edital
ficam reunidos nas respectivas páginas de projeto e chamamento.

As 29 fichas documentais foram liberadas em HTML. O PDF do organograma foi
conferido integralmente em uma página e tem alternativa textual em Governança.
Com a última aprovação, o build inclui 29 PDFs de consulta.
As versões HTML estão vinculadas às fichas.
Os documentos históricos conservam as datas e os valores do acervo, com
as divergências apontadas nas transcrições.
[Auditoria por arquivo](migracao/AUDITORIA_DOCUMENTOS.md#aprovação-das-cópias-para-consulta-em-11122026).

O termo do Festival das Minas foi liberado como resumo documental. A vigência
e o total liberado estão referenciados no [Portal da Transparência da CGU](https://portaldatransparencia.gov.br/convenios/986985).
O detalhamento das ordens bancárias, a prestação de contas e a remuneração
da equipe não foram confirmados. O site registra a diferença de datas e local
entre o termo e o plano de trabalho.

As seções abaixo descrevem as etapas anteriores à aprovação editorial.

## Aplicativo e conteúdo

Astro estático, Tailwind, TypeScript e Zod, com lockfile e Node 26.13.0.
Coleções: configuração, páginas, projetos, notícias, FAQ, documentos, parcerias,
parceiros e indicadores. Nenhum backend de produção foi introduzido.

- Home, navegação mobile/desktop, Projetos no primeiro nível e contato único.
- Formas abstratas e degradês, parallax nos fundos,
  cards com contorno/sombra e inclinação ao mouse, menu com realce de interação
  e barra de progresso fixa no topo. Movimento reduzido e toque mantêm fundos
  e cards estáveis. Instagram e LinkedIn confirmados pelo responsável, com
  ícones interativos no rodapé e destinos na configuração Markdown.
- Botão Libras fixo em todas as páginas, integrado ao VLibras oficial sob
  demanda; teclado, ajuda em falhas e instruções sem JavaScript. Ver
  [integração e evidências](INTEGRACAO_VLIBRAS.md).
- Acervo importado: 27 posts, classificados pelas categorias em 24 matérias,
  dois posts de Projetos e um Edital. Notícias tem 23 capas, 11 imagens de
  galeria, duas páginas de 12, filtros globais por categoria/ano, histórico de
  URL e navegação sem JavaScript. Os outros posts levam a projetos/transparência.
- Home com notícias recentes e parceiros visíveis conforme o ambiente.
- Abertura da home com fotografias dos projetos, fundo azul-marinho e seções
  com fundos coloridos. `homeHeroSources` seleciona as fontes no Markdown;
  Raias ocupa a imagem principal e Festival das Minas a imagem de apoio. As
  fontes aceitam projetos publicados em destaque ou notícias visíveis no ambiente.
  A nova capa própria do Raias aparece também no build estático. No celular, texto e
  chamadas aparecem antes das fotos; no desktop, elas ficam à direita.
- RSS somente de notícias publicadas, timestamps GMT de origem, canonical,
  Open Graph/NewsArticle, sitemap, robots e busca Pagefind na lupa.
- Chamamentos como área geral do site, agrupada por projeto e com acesso pelas
  páginas de Projetos. Edital 001/2026 e plano de trabalho de 2026 ficam no
  Festival das Minas: 27 fichas em Transparência e duas em Chamamentos na revisão.
- Documentos institucionais antes dos anos; atalhos repetidos retirados da página
  principal de Transparência. Missão e Objetivos usam títulos e lista numerada.
- FAQ com seis respostas e fontes de história/cultura/equipe disponíveis em dev.
- Organograma transcrito para HTML na revisão de governança.
- Dois projetos públicos e quatro novos em revisão: Laço Azul, Cine Fluir,
  Fluir Lab e Batuquinho. Notícias e documentos relacionados por slug.
  Capas/galerias próprias, localidade, datas e situação têm campos tipados;
  a revisão local também mostra capas das notícias relacionadas.
- Páginas internas dos projetos com abertura azul-marinho, foto panorâmica,
  resumo amplo, quadro de informações, galeria e notícias relacionadas em cards.
  A galeria usa imagens próprias ou fontes selecionadas em `gallerySources`;
  projetos sem imagens mantêm uma composição para futuros registros.
  As imagens abrem em modal na mesma página, com setas, teclado, gesto horizontal,
  legenda e contador. Fechar restaura o foco e a rolagem; sem JavaScript, o link
  abre a imagem na mesma aba.
- Seis fotos próprias de Raias do Amanhã e seis de Laço Azul em capas e
  galerias, selecionadas da pasta local `fotos/`. Os 24 WebP (grandes e miniaturas)
  ficam em src/assets/noticias/, sem metadados e sem depender dos originais.
  Laço Azul continua em rascunho, com suas fotos excluídas do build estático.
  Fonte e seleção: [FOTOS_PROJETOS.md](migracao/FOTOS_PROJETOS.md).
- Indicadores tipados distinguem meta e realizado e exigem fonte/período.
  Nenhum indicador real foi inventado para preencher a interface.
- Parceiros recuperados como rascunhos; publicação exige fonte/conferência.

Há 75 rascunhos, incluindo os quatro novos projetos, o planejamento do Raias
para 2027, 29 fichas documentais e o cadastro de parceria real
festival-das-minas-986985-2025. Termo e plano foram recuperados de links do post
WordPress 6948. O global pactuado é R$ 200.000,00; repasses, contas e equipe
continuam em conferência. Datas/locais divergem entre os documentos. Isso está
expresso no cadastro local, sem converter pendência em zero ou não aplicável.

O acervo selecionado tem 123 arquivos e 87.911.786 bytes: 94 WebP e 29 PDFs.
Inclui 24 WebP de 12 fotos fornecidas em 17/11, somando 4.310.698 bytes;
a recuperação anterior do WordPress tinha 99 arquivos e 83.601.088 bytes.
Quinze PDFs são cópias de consulta saneadas; 14 permanecem originais pendentes
de aprovação. Hashes, origem, variante e tamanho estão no catálogo e nos MD.
Os 27 PDFs iniciais/111 páginas e os dois instrumentos/59 páginas foram
examinados. Os 15 derivados/98 páginas tiveram re-OCR e amostra visual; não
preservam assinatura digital nem estrutura acessível do original.

Todos esses rascunhos são exibidos somente na revisão local. O build atual
contém 24 HTMLs, RSS e índice Pagefind de 22 páginas; não contém PDFs ou imagens
pendentes, rotas de revisão ou dados de formulários. As fontes originais WXR e
public_html/ permanecem ignoradas e intactas, assim como a pasta local fotos/.
Essas fontes não são necessárias para executar
o aplicativo com os arquivos selecionados.

Contato oficial: fonte única em src/content/configuracao/instituto.md.
O número (62) 99644-0254 atende somente por WhatsApp, em wa.me/5562996440254;
o e-mail confirmado é contato@institutofluir.org.br. Rodapé e página Contato
mostram os dois canais e não oferecem ligação telefônica.

## Qualidade e migração

npm ci foi conferido em pasta temporária; check, build, verificadores e suítes
passaram. A rodada ampliada anterior à classificação teve 131 verificações de
navegador, sem falhas, com limites manuais explicitados. Após corrigir a seleção
de notícias, passaram 28 testes Node, 28 de migração, 13 de URLs, sete de revisão,
seis do site estático e publicação sintética. Foram corrigidos favicon,
fechamento da busca, hierarquia de subtítulos e parágrafos WordPress.
Ver [classificação dos posts](migracao/CLASSIFICACAO_POSTS.md).

Em 07/11, a restauração do VLibras passou no check, nos 28 testes Node, build,
verificadores, dez testes do site estático, sete de revisão e publicação
sintética. A abertura e o fechamento do serviço real foram conferidos em
localhost. A tradução linguística e a homologação manual completa não foram
atestadas por essa integração.

Nos ajustes de 11/11 passaram check, 31 testes Node, build/verificador, oito
testes de revisão, 11 testes estáticos e publicação sintética. As 29 fichas e
seus PDFs continuam acessíveis na revisão, com hashes conferidos. O Docker
local foi reconstruído e subiu saudável na porta 3018. A revisão estática de
Chamamentos não encontrou problemas acionáveis; os limites de aprovação
editorial e acessibilidade manual continuam vigentes.

Na revisão fotográfica da home, passaram check, 31 testes Node, 12 testes
estáticos, nove de revisão e publicação sintética. Carregamento, alternativas
textuais, recortes, foco por teclado e ausência de overflow foram conferidos.
Fotos de fontes em rascunho permanecem ausentes do build; a abertura textual
com fundo de cor é mantida nesse caso. Capturas em `.cache/home-20261111/`.

O portfólio recebido em PDF foi transcrito para revisão em Markdown. O original
permanece ignorado e fora do Docker/artefato; previsões de 2027 não foram
convertidas em resultados. O catálogo local mostra seis projetos e o build,
dois. Passaram check, 31 testes Node, dez de revisão, 13 estáticos e publicação
sintética. Cinco páginas foram conferidas em cinco larguras sem overflow;
os filtros e o índice de revisão funcionaram, e axe não apontou violações nas
regras selecionadas em duas páginas. Fonte e limites em
[PROJETOS_PDF_LOCAL.md](migracao/PROJETOS_PDF_LOCAL.md).

No redesenho das páginas de projeto passaram check, 35 testes Node, os 12 casos
de revisão, 14 estáticos e publicação sintética. Foram conferidos 30 layouts
(seis projetos em cinco larguras), carregamento das galerias e links por teclado.
Axe sem violações nas regras selecionadas em três páginas a 375/1440 px.
O resumo do Fluir Lab passou de duas para uma linha no desktop, mantendo reflow
no celular. Docker local reconstruído e saudável; evidências em
`.cache/projeto-interno-20261111/`. Galerias de fontes em rascunho permanecem
excluídas do build, com espaço para registros futuros nesse ambiente.

O modal da galeria passou em seis testes pertinentes e foi conferido no Docker
em seis dimensões, incluindo celular na horizontal, sem overflow ou erros de
JavaScript. Foco cíclico, Escape, clique fora, botões de 44 px e gesto de toque
emulado foram verificados. Axe sem violações nas regras selecionadas a 375/1440
px; publicação sintética verificou também a galeria com uma única imagem
aprovada de teste. Evidências em `.cache/projeto-interno-20261111/modal-qa.json`.

Mapa de 161 URLs consolidado, com conflitos dos dois projetos resolvidos pela
preservação da rota de projeto. Inscrições ficam retidas para homologação do
fluxo; arquivos legados e destinos pendentes têm ações por URL. O gerador rejeita
rascunhos, caminhos inseguros, ciclos e mudanças indevidas em projetos, incluindo
URLs sem barra. Nenhuma regra 301 foi aprovada/ativada.

Na prévia de movimento de 12/11 passaram check, 35 testes Node, 14 estáticos,
os 20 casos de revisão e publicação sintética. Foram conferidos 35 layouts e
oito verificações axe, sem overflow ou violações nas regras selecionadas.
Capturas e relatório em `.cache/visual-movimento-20261112/`. O Docker local não
respondeu; aquela conferência usou o Astro em `http://localhost:4330/`.
A prévia permaneceu sem commit em 12/11, conforme pedido inicial. Em 13/11,
o responsável autorizou commits locais por etapa. As mudanças de código foram
registradas em `0feaa00`, `8ecfcb3`, `76a3b05` e `ca0bdce`; a documentação tem
commit próprio. Check, 35 testes Node, 20 de revisão, 14 estáticos e
build/verificador foram repetidos com sucesso em 13/11 após separar os estilos
por componente. Artefatos de navegador em `.cache/commits-20261113/`.
Sem push ou deploy; a operação do Docker não foi repetida nesta etapa.


Em 17/11, a home passou a priorizar Raias e foram incorporadas 12 fotos próprias
em capas e galerias, com os originais fora do Git. Check, 35 testes Node, 22 casos
de revisão e 15 estáticos passaram, além de build/verificador. Quinze layouts,
seis verificações axe e 24 imagens foram conferidos, sem overflow, violações nas
regras selecionadas ou erros de JavaScript. Laço Azul e suas 12 versões WebP
continuam excluídos do build público. Evidências em `.cache/fotos-20261117/`.
A prévia solicitada pelo responsável está no Astro em `http://localhost:4330/`.

## Git e operação

main local vinculado a https://github.com/vitfera/institutofluir.git. Os commits
deste ciclo são locais; o agente não fez push, alteração de DNS ou deploy em
cPanel. O responsável confirmou em 09/11 a execução do Docker no servidor de
homologação. O WordPress permanece preservado.

O exame encontrou originais com identificadores no commit local de recuperação.
Treze blobs originais foram substituídos no histórico da main por cópias de
consulta. O backup bundle completo foi verificado e preservado em diretório
privado na Biblioteca local, fora do htdocs. A preparação e a troca local
preservaram a árvore final, os 11 commits existentes, mensagens, autores e
datas. O guard não encontrou os originais restritos no histórico preparado
nem na main aplicada.
O hook de pre-push está ativo e o CI verifica o histórico completo.
Originais permanecem no backup privado e em objetos/referências locais antigos;
não houve exclusão física nem push. Ver [registro](GIT_SANEAMENTO.md).

GitHub Actions e scripts SSH/rsync estão preparados e testados offline. Deploy
fica desabilitado por padrão; staging depende da infraestrutura posterior à
validação local. Produção exige acionamento manual, aprovação de corte e do
ambiente. Não há exclusão remota; sentinela, host key e proteção WordPress são
exigidas. Nada foi testado ou publicado numa hospedagem real neste ciclo.

## Referências e critérios humanos restantes

[Validação local final](VALIDACAO_LOCAL_FINAL.md),
[QA de acessibilidade](QA_ACESSIBILIDADE.md),
[performance](QA_PERFORMANCE.md), [testes](VERIFICACAO_LOCAL.md),
[revisão editorial](REVISAO_EDITORIAL.md),
[auditoria documental](migracao/AUDITORIA_DOCUMENTOS.md),
[instrumentos](migracao/INSTRUMENTOS_PENDENTES.md),
[URLs](migracao/MAPA_URLS.md) e [cPanel](OPERACAO_CPANEL.md).

O responsável precisa validar conteúdo atual, mandatos, imagens e direitos,
resolver os documentos divergentes e aprovar os dados financeiros/documentais.
A etapa local de acessibilidade foi aceita com os testes de teclado, toque
emulado e zoom nativo. O responsável dispensou a execução em aparelho físico
e com leitor de tela nesta rodada. Os testes cobrem os critérios registrados
no relatório de QA.
A infraestrutura externa será tratada depois da validação local final.
